<?php
session_start();
require_once __DIR__ . "/conexion.php";

$mensaje = "";

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $identificador = trim($_POST["identificador"]);
    $password = $_POST["password"];

    $sql = "SELECT id, nombre, usuario, correo, password FROM usuarios WHERE usuario = ? OR correo = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ss", $identificador, $identificador);
    $stmt->execute();
    $resultado = $stmt->get_result();

    if ($resultado->num_rows == 1) {
        $datos = $resultado->fetch_assoc();

        if (password_verify($password, $datos["password"])) {
            session_regenerate_id(true);

            $_SESSION["id"] = $datos["id"];
            $_SESSION["nombre"] = $datos["nombre"];
            $_SESSION["usuario"] = $datos["usuario"];

            header("Location: ../index.php");
            exit;
        } else {
            $mensaje = "Contraseña incorrecta.";
        }
    } else {
        $mensaje = "No encontramos una cuenta con esos datos.";
    }

    $stmt->close();
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Iniciar sesión - Golwen</title>
    <link rel="stylesheet" href="../css/cuentas.css">
</head>
<body>

<div class="contenedor-cuenta">
    <div class="logo-cuenta">GOLWEN</div>
    <h1>¡Qué bueno verte de nuevo!</h1>

    <?php if (!empty($mensaje)): ?>
        <p class="mensaje"><?php echo htmlspecialchars($mensaje); ?></p>
    <?php endif; ?>

    <form method="POST" action="login.php">
        <label>Usuario o correo electrónico:</label>
        <input type="text" name="identificador" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" required>

        <label>Contraseña:</label>
        <input type="password" name="password" autocomplete="current-password" enterkeyhint="go" required>

        <button type="submit">Iniciar sesión</button>
    </form>

    <p class="enlace">
        ¿Todavía no tienes cuenta? <a href="registro.php">Regístrate aquí</a>
    </p>

    <a href="../index.php" class="boton-cuenta">Volver a Golwen</a>
</div>

</body>
</html>
