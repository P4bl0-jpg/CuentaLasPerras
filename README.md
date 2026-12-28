# CuentaLasPerras 💸

Suite de finanzas personales **100% local y *privacy-first***. Sube el CSV de tu banco, gestiona tus gastos fijos, controla tus metas de ahorro y organiza tu lista de la compra inteligente sin que tus datos salgan nunca de tu navegador.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?logo=tailwind-css&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

## ✨ Características

- **Privacidad total:** Todo el procesamiento se realiza en el navegador con PapaParse y persistencia en `localStorage`. No hay backend, base de datos ni rastreo.
- **Dashboard CSV con mapeo de columnas:** Compatible con cualquier formato bancario (incluye plantillas de ejemplo de BBVA, CaixaBank, Revolut y Santander en `public/samples`).
- **Categorización automática:** Detecta conceptos comunes (supermercados, suscripciones, suministros, ocio, etc.) y permite editar cualquier categoría manualmente al vuelo.
- **Visualización clara y presupuestos:** Tarjetas de resumen (ingresos, gastos y balance neto), gráficos interactivos con Recharts (donut y barras por categoría) y límites de presupuesto mensual con barras de progreso.
- **Filtro y búsqueda:** Encuentra movimientos por concepto o filtra por categoría desde la tabla interactiva.
- **Hucha (Metas de ahorro):** Crea objetivos personalizados, añade o retira dinero y controla el progreso porcentual y cuánto te falta.
- **Gastos Fijos Mensuales:** Controla tus recibos y suscripciones recurrentes organizados por categorías.
- **Lista de la Compra Inteligente:**
  - Soporte por **unidad** o por **peso** (cálculo automático de `€/kg` para carnes, pescados o embutidos).
  - **Comparativa de precios** respecto a la última compra (indicadores de subida o bajada).
  - **Fotos en local** comprimidas automáticamente con Canvas para no saturar el navegador.
  - **Finalizar compra e historial de tickets** con registro mensual acumulado.
- **Personalización total y Ajustes:** Menú desplegable en la cabecera con **Exportar/Importar backup en JSON** y un editor de **temas y colores libres** (presets *Esmeralda*, *Océano*, *Cyberpunk*, *Atardecer*, *Modo Claro* o selectores independientes).

## 🚀 Instalación y uso en local

1. Clona el repositorio:
   ```bash
   git clone [https://github.com/P4bl0-jpg/CuentaLasPerras.git](https://github.com/P4bl0-jpg/CuentaLasPerras.git)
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
│   ├── sample-expenses.csv        # Datos de ejemplo para probar en 1 clic
│   └── samples/                   # Plantillas CSV de BBVA, CaixaBank, Revolut y Santander
├── src/
│   ├── components/
│   │   ├── BudgetLimits.jsx       # Límites de presupuesto mensual por categoría
│   │   ├── Charts.jsx             # Gráficos de categorías (donut y barras)
│   │   ├── CsvColumnMapper.jsx    # Mapeo manual/automático de columnas CSV
│   │   ├── FileUploader.jsx       # Subida de CSV y botón de datos de prueba
│   │   ├── MonthlyBills.jsx       # Gestor de gastos fijos mensuales
│   │   ├── SavingsGoals.jsx       # Hucha y metas de ahorro
│   │   ├── ShoppingList.jsx       # Lista de la compra con fotos, €/kg y tickets
│   │   ├── SummaryCards.jsx       # Tarjetas de ingresos, gastos y balance
│   │   ├── ThemeCustomizer.jsx    # Selector de presets y colores libres
│   │   └── TransactionList.jsx    # Tabla filtrable con edición de categorías
│   ├── utils/
│   │   ├── backup.js              # Exportación e importación de backup en JSON
│   │   ├── categorize.js          # Motor de reglas de categorización
│   │   ├── parseCsv.js            # Limpieza y lectura de CSV con PapaParse
│   │   └── theme.js               # Presets y persistencia del tema visual
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## 🛠️ Estado de mejoras

- [x] Mapeo manual de columnas para adaptarse a cualquier formato bancario.
- [x] Copia de seguridad local (Exportar / Importar JSON).
- [x] Límites de presupuesto mensual con selector de mes, Hucha, Gastos Fijos y Lista de la Compra inteligente.
- [x] Temas predefinidos y personalización total de colores desde la rueda de ajustes.
- [x] Guardado de reglas personalizadas de categorización en `localStorage`.
- [x] Gráfico de evolución mensual (ingresos vs gastos).
- [x] Detección automática de suscripciones y cargos duplicados en el CSV.
- [x] Gestor de reglas personalizadas (ver, editar y borrar reglas guardadas).
- [x] Rediseño estético estilo **Liquid Glass** (cristal translúcido y brillos dinámicos).
- [ ] Exportar informes mensuales en PDF o CSV filtrado.
- [ ] Modo multi-moneda (€, $, £) con selector en Ajustes.
- [ ] Instalación como PWA (app offline en móvil y escritorio).

## 📄 Licencia

Distribuido bajo la licencia MIT.