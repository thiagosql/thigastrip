@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist "fotos\fundos" mkdir "fotos\fundos"
echo Baixando as fotos de fundo do site antigo (Imgur)...
curl -L -s -o "fotos\fundos\index.png"    "https://i.imgur.com/d3s7xt2.png"
curl -L -s -o "fotos\fundos\sobre.png"    "https://i.imgur.com/H6kV2rr.png"
curl -L -s -o "fotos\fundos\contato.png"  "https://i.imgur.com/R2vOCAy.png"
curl -L -s -o "fotos\fundos\mapa.png"     "https://i.imgur.com/ZWfqbFo.png"
curl -L -s -o "fotos\fundos\diario.png"   "https://i.imgur.com/LNfmeeZ.png"
curl -L -s -o "fotos\fundos\eventos.png"  "https://i.imgur.com/ZPopEyX.png"
curl -L -s -o "fotos\fundos\galeria.png"  "https://i.imgur.com/2TNZTqa.png"
curl -L -s -o "fotos\fundos\roteiros.png" "https://i.imgur.com/Wg0a5I4.png"
echo.
echo Pronto. Abra o site de novo (Ctrl+F5) para ver as fotos.
echo Se alguma foto tiver sido apagada do Imgur, troque pelo arquivo que quiser, com o mesmo nome.
pause
