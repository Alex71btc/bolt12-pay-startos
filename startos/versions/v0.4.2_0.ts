import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'

export const v0_4_2_0 = VersionInfo.of({
  version: '0.4.2:0',

  releaseNotes: {
    en_US: `Major update with independent LND and Phoenixd backends, including Phoenixd-only operation without LND. Manage your existing on-chain wallet with Bitcoin payments, UTXO selection and fee acceleration, depending on backend capabilities. Redesigned Pay and Receive interface, wallet-specific BOLT12 offers and BIP353 addresses, BIP21 support, transaction history, fiat valuations and CSV exports. Android Companion 1.2.1 adds encrypted Lightning and on-chain notifications. Improved backend lifecycle management, privacy cleanup, payment security and persistent NWC budget accounting.`,

    de_DE: `Großes Update mit unabhängigen LND- und Phoenixd-Backends, einschließlich eigenständigem Phoenixd-Betrieb ohne LND. Verwalte deine bestehende On-Chain-Wallet mit Bitcoin-Zahlungen, UTXO-Auswahl und Gebührenerhöhung, abhängig vom Backend. Neu gestaltete Oberfläche zum Senden und Empfangen, Wallet-spezifische BOLT12 Offers und BIP353-Adressen, BIP21-Unterstützung, Transaktionshistorie, Fiat-Bewertungen und CSV-Export. Android Companion 1.2.1 bietet verschlüsselte Lightning- und On-Chain-Benachrichtigungen. Verbesserte Backend-Verwaltung, optionale Datenbereinigung, Zahlungssicherheit und dauerhafte NWC-Budgetverwaltung.`,

    es_ES: `Gran actualización con backends LND y Phoenixd independientes, incluido el funcionamiento de Phoenixd sin LND. Gestiona tu cartera on-chain existente con pagos Bitcoin, selección de UTXO y aceleración de comisiones según el backend. Interfaz de envío y recepción renovada, ofertas BOLT12 y direcciones BIP353 específicas de cada cartera, soporte BIP21, historial de transacciones, valoraciones fiat y exportación CSV. Android Companion 1.2.1 incorpora notificaciones cifradas Lightning y on-chain. Mejoras en la gestión de backends, privacidad, seguridad de pagos y contabilidad persistente de presupuestos NWC.`,

    fr_FR: `Mise à jour majeure avec des backends LND et Phoenixd indépendants, dont Phoenixd sans LND. Gérez votre portefeuille on-chain existant avec les paiements Bitcoin, la sélection des UTXO et l'accélération des transactions selon le backend. Nouvelle interface d'envoi et de réception, offres BOLT12 et adresses BIP353 propres à chaque portefeuille, prise en charge de BIP21, historique des transactions, valorisations fiat et export CSV. Android Companion 1.2.1 ajoute les notifications chiffrées Lightning et on-chain. Gestion améliorée des backends, confidentialité, sécurité des paiements et comptabilité persistante des budgets NWC.`,

    pl_PL: `Duża aktualizacja z niezależnymi backendami LND i Phoenixd, w tym obsługą Phoenixd bez LND. Zarządzaj istniejącym portfelem on-chain, korzystając z płatności Bitcoin, wyboru UTXO i przyspieszania transakcji zależnie od backendu. Nowy interfejs wysyłania i odbierania płatności, oferty BOLT12 i adresy BIP353 przypisane do portfeli, obsługa BIP21, historia transakcji, wyceny fiat i eksport CSV. Android Companion 1.2.1 oferuje szyfrowane powiadomienia Lightning i on-chain. Ulepszone zarządzanie backendami, prywatność, bezpieczeństwo płatności i trwałe rozliczanie budżetów NWC.`,
  },

  migrations: {
    up: async () => {},
    down: IMPOSSIBLE,
  },
})
