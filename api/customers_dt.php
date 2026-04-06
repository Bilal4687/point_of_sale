<?php
// api/customers_dt.php
require_once 'firebase_helper.php';

$fb = new FirebaseHelper();
$data = $fb->get('customers');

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
        return (strpos(strtolower($p['businessName']), strtolower($searchValue)) !== false) ||
            (strpos(strtolower($p['contactPerson']), strtolower($searchValue)) !== false);
    });
}
$filteredRecords = count($items);

$columns = ['businessName', 'contactPerson', 'phone', 'customerType', 'creditBalance', 'id'];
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
    $output[] = [
        $item['businessName'],
        $item['contactPerson'] ?? '-',
        $item['phone'],
        $item['customerType'] ?? '-',
        '<span class="' . (($item['creditBalance'] ?? 0) > 0 ? 'text-danger' : '') . '">₹' . number_format($item['creditBalance'] ?? 0, 2) . '</span>',
        '<div class="btn-group">
            <button class="btn btn-sm btn-outline-info" onclick="showCustomerPricing(\'' . $item['id'] . '\')"><i class="bi bi-tag"></i></button>
            <button class="btn btn-sm btn-outline-primary" onclick="editCustomer(\'' . $item['id'] . '\')"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteCustomer(\'' . $item['id'] . '\')"><i class="bi bi-trash"></i></button>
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