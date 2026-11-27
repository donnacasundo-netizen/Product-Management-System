
<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: http://localhost:4200");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

if (
    !isset($data["name"]) ||
    !isset($data["price"]) ||
    !isset($data["quantity"]) ||
    !isset($data["category"])
) {
    http_response_code(400);
    echo json_encode(["message" => "Required fields are missing."]);
    exit;
}

$name = $data["name"];
$price = (float) $data["price"];
$quantity = (int) $data["quantity"];
$category = $data["category"];
$description = $data["description"] ?? "";

$sql = "INSERT INTO products (name, price, quantity, category, description)
        VALUES (?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param("sdiss", $name, $price, $quantity, $category, $description);

if ($stmt->execute()) {
    echo json_encode([
        "message" => "Product added successfully!",
        "id" => $conn->insert_id
    ]);
} else {
    http_response_code(500);
    echo json_encode(["message" => "Failed to add product."]);
}

$stmt->close();
$conn->close();
?>
