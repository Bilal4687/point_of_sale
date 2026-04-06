<?php
// api/products_dt.php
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

// Convert Firebase associative array to list with IDs
$products = [];
foreach ($data as $id => $item) {
    if (is_array($item)) {
        $item['id'] = $id;
        $products[] = $item;
    }
}

$totalRecords = count($products);

// Filtering
$searchValue = $_GET['search']['value'];
if (!empty($searchValue)) {
    $products = array_filter($products, function ($p) use ($searchValue) {
        return (strpos(strtolower($p['name']), strtolower($searchValue)) !== false) ||
            (strpos(strtolower($p['category']), strtolower($searchValue)) !== false);
    });
}
$filteredRecords = count($products);

// Sorting
$columns = ['name', 'category', 'basePrice', 'unit', 'status', 'id'];
$orderColumnIndex = $_GET['order'][0]['column'];
$orderDir = $_GET['order'][0]['dir'];
$orderColumn = $columns[$orderColumnIndex];

usort($products, function ($a, $b) use ($orderColumn, $orderDir) {
    $valA = $a[$orderColumn] ?? '';
    $valB = $b[$orderColumn] ?? '';

    if ($orderDir === 'asc') {
        return $valA <=> $valB;
    } else {
        return $valB <=> $valA;
    }
});

// Pagination
$start = intval($_GET['start']);
$length = intval($_GET['length']);
$products = array_slice($products, $start, $length);

// Format for DataTables
$output = [];
foreach ($products as $p) {
    $output[] = [
        $p['name'],
        $p['category'] ?? '',
        "₹" . number_format($p['basePrice'], 2),
        $p['unit'],
        '<span class="badge bg-' . ($p['status'] === 'Active' ? 'success' : 'danger') . '">' . $p['status'] . '</span>',
        '<div class="btn-group">
            <button class="btn btn-sm btn-outline-primary" onclick="editProduct(\'' . $p['id'] . '\')"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteProduct(\'' . $p['id'] . '\')"><i class="bi bi-trash"></i></button>
        </div>'
    ];
}

echo json_encode([
    "draw" => intval($_GET['draw']),
    "recordsTotal" => $totalRecords,
    "recordsFiltered" => $filteredRecords,
    "data" => $output
]);
?>