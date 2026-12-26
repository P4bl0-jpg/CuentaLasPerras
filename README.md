# CuentaLasPerras 💸

Dashboard de gastos personales **100% local y *privacy-first***. Sube el CSV de tu banco y analiza tus ingresos, gastos y categorías al instante sin que tus datos salgan nunca de tu navegador.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?logo=tailwind-css&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

## ✨ Características

- **Privacidad total:** Todo el procesamiento se realiza en el navegador con PapaParse. No hay backend, base de datos ni rastreo.
- **Categorización automática:** Detecta conceptos comunes (supermercados, suscripciones, suministros, ocio, etc.) y permite editar cualquier categoría manualmente al vuelo.
- **Visualización clara:** Tarjetas de resumen (ingresos, gastos y balance neto) y gráficos interactivos con Recharts (donut y barras por categoría).
- **Filtro y búsqueda:** Encuentra movimientos por concepto o filtra por categoría desde la tabla interactiva.
- **Datos de prueba incluidos:** Botón de un clic para probar el dashboard sin necesidad de subir un extracto bancario real.

## 🚀 Instalación y uso en local

1. Clona el repositorio:
   ```bash
   git clone https://github.com/TU_USUARIO/CuentaLasPerras.git
   cd CuentaLasPerras
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Arranca el servidor de desarrollo:
   ```bash
   npm run dev
   ```

4. Abre el enlace que aparece en la terminal (normalmente `http://localhost:5173/`).

## 📁 Estructura del proyecto

```text
CuentaLasPerras/
├── public/
│   └── sample-expenses.csv    # Datos de ejemplo para probar en 1 clic
├── src/
│   ├── components/
│   │   ├── Charts.jsx         # Gráficos de categorías (donut y barras)
│   │   ├── FileUploader.jsx   # Subida de CSV y botón de datos de prueba
│   │   ├── SummaryCards.jsx   # Tarjetas de ingresos, gastos y balance
│   │   └── TransactionList.jsx# Tabla filtrable con edición de categorías
│   ├── utils/
│   │   ├── categorize.js      # Motor de reglas de categorización
│   │   └── parseCsv.js        # Limpieza y lectura de CSV con PapaParse
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## 🛠️ Próximas mejoras

- [ ] Mapeo manual de columnas para adaptarse a cualquier formato bancario.
- [ ] Guardado de reglas personalizadas en `localStorage`.
- [ ] Gráfico de evolución mensual (ingresos vs gastos).

## 📄 Licencia

Distribuido bajo la licencia MIT.