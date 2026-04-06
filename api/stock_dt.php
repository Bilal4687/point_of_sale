<?php
// api/stock_dt.php
require_once 'firebase_helper.php';

$fb = new FirebaseHelper();
$data = $fb->get('products');

if (!$data) {
    echo json_encode([
        "draw" => intval($_GET['draw']),
        "recordsTotal" => 0,
        "recordsFiltered" => 0,
        "data" => []
    ]);
    exit;
}

$items = [];
foreach ($data as $id => $item) {
    if (is_array($item)) {
        $item['id'] = $id;
        $items[] = $item;
    }
}
$totalRecords = count($items);

$searchValue = $_GET['search']['value'];
if (!empty($searchValue)) {
    $items = array_filter($items, function ($p) use ($searchValue) {
        return (strpos(strtolower($p['name']), strtolower($searchValue)) !== false) ||
            (strpos(strtolower($p['category']), strtolower($searchValue)) !== false);
    });
}
$filteredRecords = count($items);

$columns = ['name', 'category', 'currentStock', 'minStock', 'unit', 'id'];
$orderColumnIndex = $_GET['order'][0]['column'];
$orderDir = $_GET['order'][0]['dir'];
$orderColumn = $columns[$orderColumnIndex];

usort($items, function ($a, $b) use ($orderColumn, $orderDir) {
    $valA = $a[$orderColumn] ?? '';
    $valB = $b[$orderColumn] ?? '';
    if ($orderDir === 'asc')
        return $valA <=> $valB;
    else
        return $valB <=> $valA;
});

$start = intval($_GET['start']);
$length = intval($_GET['length']);
$items = array_slice($items, $start, $length);

$output = [];
foreach ($items as $item) {
    $stock = $item['currentStock'] ?? 0;
    $minStock = $item['minStock'] ?? 0;
    $statusClass = 'success';
    $statusText = 'Good Stock';

    if ($stock == 0) {
        $statusClass = 'danger';
        $statusText = 'Out of Stock';
    } elseif ($stock <= $minStock) {
        $statusClass = 'warning';
        $statusText = 'Low Stock';
    }

    $output[] = [
        $item['name'],
        $item['category'] ?? '-',
        $stock,
        $minStock,
        $item['unit'],
        '<span class="badge bg-' . $statusClass . '">' . $statusText . '</span>',
        '<button class="btn btn-sm btn-outline-primary" onclick="showStockAdjustment(\'' . $item['id'] . '\')"><i class="bi bi-plus-slash-minus"></i></button>'
    ];
}

echo json_encode([
    "draw" => intval($_GET['draw']),
    "recordsTotal" => $totalRecords,
    "recordsFiltered" => $filteredRecords,
    "data" => $output
]);
?>