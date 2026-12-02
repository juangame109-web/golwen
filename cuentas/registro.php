<?php
session_start();
require_once __DIR__ . "/conexion.php";

$mensaje = "";

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $nombre = trim($_POST["nombre"]);
    $usuario = trim($_POST["usuario"]);
    $correo = trim($_POST["correo"]);
    $password = $_POST["password"];

    if (empty($nombre) || empty($usuario) || empty($correo) || empty($password)) {
        $mensaje = "Completa todos los campos.";
    } elseif (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
        $mensaje = "Escribe un correo electrónico válido.";
    } else {
        $password_segura = password_hash($password, PASSWORD_DEFAULT);

        $sql = "INSERT INTO usuarios (nombre, usuario, correo, password) VALUES (?, ?, ?, ?)";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("ssss", $nombre, $usuario, $correo, $password_segura);

        if ($stmt->execute()) {
            $_SESSION["id"] = $conn->insert_id;
            $_SESSION["nombre"] = $nombre;
            $_SESSION["usuario"] = $usuario;
            $stmt->close();
            header("Location: ../index.php");
            exit;
        } else {
            $mensaje = "No se pudo crear la cuenta. Comprueba si el usuario o el correo ya existen.";
        }

        $stmt->close();
    }
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Registro - Golwen</title>
    <link rel="stylesheet" href="../css/cuentas.css">
</head>
<body>

<div class="contenedor-cuenta">
    <div class="logo-cuenta">GOLWEN</div>
    <h1>¡Crea tu cuenta!</h1>

    <?php if (!empty($mensaje)): ?>
        <p class="mensaje"><?php echo htmlspecialchars($mensaje); ?></p>
    <?php endif; ?>

    <form method="POST" action="registro.php">
        <label>Nombre completo:</label>
        <input type="text" name="nombre" maxlength="100" autocomplete="name" enterkeyhint="next" required>

        <label>Nombre de usuario:</label>
        <input type="text" name="usuario" maxlength="50" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" required>

        <label>Correo electrónico:</label>
        <input type="email" name="correo" maxlength="100" autocomplete="email" inputmode="email" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" required>

        <label>Contraseña:</label>
        <input type="password" name="password" autocomplete="new-password" enterkeyhint="go" required>

        <button type="submit">Crear cuenta</button>
    </form>

    <p class="enlace">
        ¿Ya tienes una cuenta? <a href="login.php">Inicia sesión</a>
    </p>

    <a href="../index.php" class="boton-cuenta">Volver a Golwen</a>
</div>

</body>
</html>
