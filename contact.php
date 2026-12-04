<?php
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(403);
    echo "Ocorreu um erro. Tenta outra vez.";
    exit;
}

$name = strip_tags(trim($_POST["name"] ?? ""));
$name = str_replace(["\r", "\n"], " ", $name);
$email = filter_var(trim($_POST["email"] ?? ""), FILTER_SANITIZE_EMAIL);
$message = trim($_POST["message"] ?? "");

if ($name === "" || $message === "" || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo "Por favor preencha todos os campos corretamente.";
    exit;
}

$recipient = "diogofreitascastro@gmail.com";
$subject = "Nova mensagem de $name";

$body = "Nome: $name\n";
$body .= "E-mail: $email\n\n";
$body .= "Mensagem:\n$message\n";

// "From" should be an address on YOUR domain, or many mail servers will reject it as spam.
$headers = "From: Website <design@concorencia.pt>\r\n";
$headers .= "Reply-To: $name <$email>\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

if (mail($recipient, $subject, $body, $headers)) {
    http_response_code(200);
    echo "Obrigado, a sua mensagem foi enviada!";
} else {
    http_response_code(500);
    echo "Oops! Não foi possível enviar a mensagem.";
}