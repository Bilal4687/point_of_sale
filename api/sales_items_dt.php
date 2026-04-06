<?php
// api/sales_items_dt.php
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
        $customerName = $sale['customerName'] ?? 'Unknown';
        $date = $sale['date'] ?? '-';
        $invoiceNumber = $sale['invoiceNumber'] ?? '-';

        if (isset($sale['items']) && is_array($sale['items'])) {
            foreach ($sale['items'] as $item) {
                $dataset[] = [
                    'id' => $saleId,
                    'date' => $date,
                    'invoiceNumber' => $invoiceNumber,
                    'customerName' => $customerName,
                    'productName' => $item['productName'] ?? '-',
                    'qty' => $item['qty'] ?? 0,
                    'unit' => $item['unit'] ?? '',
                    'price' => $item['price'] ?? 0,
                    'total' => $item['total'] ?? 0
                ];
            }
        }
    }
}

// Global Filtering
if (!empty($searchValue)) {
    $dataset = array_filter($dataset, function ($item) use ($searchValue) {
        $searchValue = strtolower($searchValue);
        return strpos(strtolower($item['customerName']), $searchValue) !== false ||
            strpos(strtolower($item['productName']), $searchValue) !== false ||
            strpos(strtolower($item['invoiceNumber']), $searchValue) !== false ||
            strpos(strtolower($item['date']), $searchValue) !== false;
    });
}

$totalRecords = count($dataset);

// Sorting
$columns = ['date', 'invoiceNumber', 'customerName', 'productName', 'qty', 'price', 'total'];
$sortBy = $columns[$orderColumn] ?? 'date';

usort($dataset, function ($a, $b) use ($sortBy, $orderDir) {
    $valA = $a[$sortBy];
    $valB = $b[$sortBy];

    if (is_numeric($valA) && is_numeric($valB)) {
        return ($orderDir === 'asc') ? ($valA <=> $valB) : ($valB <=> $valA);
    }

    return ($orderDir === 'asc') ? strcmp($valA, $valB) : strcmp($valB, $valA);
});

// Pagination
$data = array_slice($dataset, $start, $length);

// Format for DataTables
$output = [];
foreach ($data as $item) {
    $output[] = [
        $item['date'],
        '<a href="#" onclick="showInvoice(\'' . $item['id'] . '\'); return false;">' . $item['invoiceNumber'] . '</a>',
        $item['customerName'],
        $item['productName'],
        $item['qty'] . ' ' . $item['unit'],
        '₹' . number_format($item['price'], 2),
        '₹' . number_format($item['total'], 2)
    ];
}

echo json_encode([
    "draw" => $draw,
    "recordsTotal" => $totalRecords, // Simplification: assuming filtered total equals total for this flattened view
    "recordsFiltered" => $totalRecords,
    "data" => $output
]);
