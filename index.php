<?php session_start(); ?>
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Golwen</title>
  <link rel="stylesheet" href="css/estilo.css">
  <script src="java-script/fondo-cielo.js" defer></script>
</head>
<body>
  <canvas id="cielo"></canvas>

  <header class="arbol">
    <div class="logo">GOLWEN</div>

    <nav>
      <a href="vocacional/test.html">Test Vocacional</a>
      <a href="matematicas/minijuegos.html">Matemáticas</a>
    </nav>

    <div class="cuenta">
      <?php if (isset($_SESSION["id"])): ?>
        <p class="saludo">¡Hola, <?php echo htmlspecialchars($_SESSION["nombre"]); ?>!</p>
        <a href="cuentas/inicio.php">Mi cuenta</a>
        <a href="cuentas/cerrar-sesion.php">Cerrar sesión</a>
      <?php else: ?>
        <p class="saludo">¡Únete a Golwen!</p>
        <a href="cuentas/login.php">Iniciar sesión</a>
        <a href="cuentas/registro.php">Crear cuenta</a>
      <?php endif; ?>
    </div>
  </header>

  <main>
    <?php include __DIR__ . "/plantillas/contenido.html"; ?>
  </main>
</body>
</html>
