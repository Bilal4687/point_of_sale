<?php
// api/sales_details_dt.php
header('Content-Type: application/json');

require_once 'firebase_helper.php';

$draw = isset($_GET['draw']) ? intval($_GET['draw']) : 1;
$start = isset($_GET['start']) ? intval($_GET['start']) : 0;
$length = isset($_GET['length']) ? intval($_GET['length']) : 10;
$searchValue = isset($_GET['search']['value']) ? $_GET['search']['value'] : '';
$orderColumn = isset($_GET['order'][0]['column']) ? intval($_GET['order'][0]['column']) : 0;
$orderDir = isset($_GET['order'][0]['dir']) ? $_GET['order'][0]['dir'] : 'desc';

$firebase = new FirebaseHelper();
$sales = $firebase->get('sales');

$dataset = [];

if ($sales) {
    foreach ($sales as $saleId => $sale) {
        $dataset[] = [
            'id' => $saleId,
            'date' => $sale['date'] ?? '-',
            'invoiceNumber' => $sale['invoiceNumber'] ?? '-',
            'customerName' => $sale['customerName'] ?? 'Unknown',
            'totalAmount' => $sale['totalAmount'] ?? 0
        ];
    }
}

// Global Filtering
if (!empty($searchValue)) {
    $dataset = array_filter($dataset, function ($item) use ($searchValue) {
        $searchValue = strtolower($searchValue);
        return strpos(strtolower($item['customerName']), $searchValue) !== false ||
            strpos(strtolower($item['invoiceNumber']), $searchValue) !== false ||
            strpos(strtolower($item['date']), $searchValue) !== false;
    });
}

$totalRecords = count($dataset);

// Sorting
$columns = ['date', 'invoiceNumber', 'customerName', 'totalAmount'];
$sortBy = $columns[$orderColumn] ?? 'date';

usort($dataset, function ($a, $b) use ($sortBy, $orderDir) {
    if ($sortBy === 'totalAmount') {
        $valA = $a[$sortBy];
        $valB = $b[$sortBy];
        return ($orderDir === 'desc') ? ($valA <=> $valB) : ($valB <=> $valA);
    }

    $valA = strtolower($a[$sortBy]);
    $valB = strtolower($b[$sortBy]);
    return ($orderDir === 'desc') ? strcmp($valA, $valB) : strcmp($valB, $valA);
});

// Pagination
$data = array_slice($dataset, $start, $length);

// Format for DataTables
$output = [];
foreach ($data as $item) {
    $output[] = [
        $item['invoiceNumber'],
        $item['date'],
        $item['customerName'],
        '₹' . number_format($item['totalAmount'], 2),
        '<button class="btn btn-sm btn-info" onclick="showInvoice(\'' . $item['id'] . '\')" title="View Invoice"><i class="bi bi-eye"></i> View</button>
         <button class="btn btn-sm btn-warning" onclick="editSale(\'' . $item['id'] . '\')" title="Edit Sale"><i class="bi bi-pencil"></i></button>'
    ];
}

echo json_encode([
    "draw" => $draw,
    "recordsTotal" => $totalRecords,
    "recordsFiltered" => $totalRecords,
    "data" => $output
]);
