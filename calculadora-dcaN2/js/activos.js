/**
 * ==========================================================================
 * BASE DE DATOS INICIAL DE ACTIVOS (Criptomonedas, ETFs y Acciones)
 * ==========================================================================
 */

const ASSETS_DATA = [
    {
        id: "btc-default",
        simbolo: "BTC",
        nombre: "Bitcoin",
        precioActual: 118453.21,
        cambio24h: 2.35,
        colorLogo: "#F7931A"
    },
    {
        id: "eth-default",
        simbolo: "ETH",
        nombre: "Ethereum",
        precioActual: 3410.50,
        cambio24h: -1.20,
        colorLogo: "#627EEA"
    },
    {
        id: "sol-default",
        simbolo: "SOL",
        nombre: "Solana",
        precioActual: 185.40,
        cambio24h: 4.15,
        colorLogo: "#14F195"
    },
    {
        id: "xrp-default",
        simbolo: "XRP",
        nombre: "Ripple",
        precioActual: 0.582,
        cambio24h: 0.85,
        colorLogo: "#23292F"
    },
    {
        id: "doge-default",
        simbolo: "DOGE",
        nombre: "Dogecoin",
        precioActual: 0.124,
        cambio24h: -2.10,
        colorLogo: "#C2A633"
    },
    {
        id: "voo-default",
        simbolo: "VOO",
        nombre: "Vanguard S&P 500 ETF",
        precioActual: 512.30,
        cambio24h: 0.45,
        colorLogo: "#8B0000"
    },
    {
        id: "qqq-default",
        simbolo: "QQQ",
        nombre: "Invesco QQQ Trust (Nasdaq 100)",
        precioActual: 480.15,
        cambio24h: 0.92,
        colorLogo: "#003366"
    },
    {
        id: "mstr-default",
        simbolo: "MSTR",
        nombre: "MicroStrategy Inc.",
        precioActual: 1420.00,
        cambio24h: 5.60,
        colorLogo: "#D32F2F"
    }
];