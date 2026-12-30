@echo off
rem Sube los cambios a una rama aparte. NO toca el sitio publico ni la base.
rem Uso: .\vista-previa.bat
set "rama=registro-nuevo"
git switch %rama% 2>nul || git switch -c %rama%
if errorlevel 1 (
  echo No se pudo cambiar a la rama %rama%. No se subio nada.
  exit /b 1
)
git add -A
git commit -m "Registro nuevo con codigo por email, boton crear cuenta y medicion"
git push -u origin %rama%
if errorlevel 1 (
  echo ERROR: no se pudo subir. Copiale este mensaje a Claude.
  exit /b 1
)
echo.
echo Listo. En Vercel - Deployments aparece como Preview, rama %rama%.
