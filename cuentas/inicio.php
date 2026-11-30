<?php
session_start();

if (!isset($_SESSION["id"])) {
    header("Location: login.php");
    exit;
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Mi cuenta - Golwen</title>
    <link rel="stylesheet" href="../css/cuentas.css">
</head>
<body>

<div class="contenedor-cuenta">
    <div class="logo-cuenta">GOLWEN</div>
    <h1>¡Bienvenido, <?php echo htmlspecialchars($_SESSION["nombre"]); ?>!</h1>
    <p class="mensaje" style="background: #e2f0d9; color: #2f5d22; border-color: #6aa84f;">Tu sesión está activa correctamente.</p>
    
    <p><strong>Usuario:</strong> <?php echo htmlspecialchars($_SESSION["usuario"]); ?></p>

    <a href="../index.php" class="boton-cuenta">Volver a Golwen</a>
    <a href="cerrar-sesion.php" class="boton-cuenta" style="background: #d9534f; border-color: #a94442; margin-top: 10px;">Cerrar sesión</a>
</div>

</body>
</html>
