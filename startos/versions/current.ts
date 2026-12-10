import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'
import { runConfigWriter } from '../utils'

export const current = VersionInfo.of({
  version: '0.4.4:1',

  releaseNotes: {
    en_US: `Package revision: migrated to Start SDK 5.0.0. Requires StartOS 0.4.3 or newer. Application version unchanged.\n\nMore accurate historical fiat valuations, persistent price references and improved CSV exports. Improved Lightning address compatibility, LNURL payments and NWC interoperability, including LaWallet. Strict DNSSEC validation for BIP353 remains in place. Eligible unsigned domains require explicit opt-in and payment confirmation. Historical fiat references are integrated into backend-scoped privacy cleanup. Existing wallets, settings and history are retained. Android Companion remains at version 1.2.2.`,

    de_DE: `Paketrevision: Migration auf Start SDK 5.0.0. Erfordert StartOS 0.4.3 oder neuer. Anwendungsversion unverändert.\n\nGenauere historische Fiat-Bewertungen, dauerhaft gespeicherte Kursreferenzen und verbesserte CSV-Exporte. Verbesserte Lightning-Adresskompatibilität, LNURL-Zahlungen und NWC-Kompatibilität einschließlich LaWallet. Die strikte DNSSEC-Prüfung für BIP353 bleibt erhalten. Geeignete unsignierte Domains erfordern eine ausdrückliche Freigabe und Zahlungsbestätigung. Historische Fiat-Referenzen werden bei der backendbezogenen Datenbereinigung berücksichtigt. Wallets, Einstellungen und Historie bleiben erhalten. Android Companion bleibt auf Version 1.2.2.`,

    es_ES: `Revisión del paquete: migración a Start SDK 5.0.0. Requiere StartOS 0.4.3 o posterior. Versión de la aplicación sin cambios.\n\nValoraciones fiat históricas más precisas, referencias de precios persistentes y exportaciones CSV mejoradas. Mayor compatibilidad con direcciones Lightning, pagos LNURL y NWC, incluido LaWallet. Se mantiene la validación DNSSEC estricta de BIP353. Los dominios sin firma compatibles requieren autorización y confirmación explícitas. Las referencias fiat se incluyen en la limpieza de datos por backend. Se conservan las carteras, los ajustes y el historial. Android Companion permanece en la versión 1.2.2.`,

    fr_FR: `Révision du paquet : migration vers Start SDK 5.0.0. Nécessite StartOS 0.4.3 ou ultérieur. Version de l’application inchangée.\n\nValorisations fiat historiques plus précises, références de prix persistantes et exports CSV améliorés. Meilleure compatibilité avec les adresses Lightning, les paiements LNURL et NWC, notamment LaWallet. La validation DNSSEC stricte de BIP353 est maintenue. Les domaines non signés compatibles nécessitent une autorisation et une confirmation explicites. Les références fiat sont intégrées au nettoyage des données par backend. Les portefeuilles, paramètres et historiques sont conservés. Android Companion reste en version 1.2.2.`,

    pl_PL: `Rewizja pakietu: migracja do Start SDK 5.0.0. Wymaga StartOS 0.4.3 lub nowszego. Wersja aplikacji bez zmian.\n\nDokładniejsze historyczne wyceny fiat, trwałe referencje kursowe i ulepszony eksport CSV. Lepsza zgodność adresów Lightning, płatności LNURL i NWC, w tym LaWallet. Ścisła walidacja DNSSEC dla BIP353 pozostaje aktywna. Obsługiwane niepodpisane domeny wymagają wyraźnej zgody i potwierdzenia płatności. Historyczne referencje fiat są uwzględniane podczas usuwania danych danego backendu. Portfele, ustawienia i historia pozostają zachowane. Android Companion pozostaje w wersji 1.2.2.`,
  },

  migrations: {
    up: async ({ effects }) => {
      const legacyPasswordSet = await storeJson
        .read((store) => store.uiPasswordSet)
        .once()
      if (legacyPasswordSet === false) {
        await runConfigWriter(effects, { command: 'mark-legacy-pending' })
      }
    },
    down: IMPOSSIBLE,
  },
})
