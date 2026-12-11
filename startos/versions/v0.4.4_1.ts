import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'
import { runConfigWriter } from '../utils'

export const v_0_4_4_1 = VersionInfo.of({
  version: '0.4.4:1',

  releaseNotes: {
    en_US: `More accurate historical fiat valuations, persistent price references and improved CSV exports. Improved Lightning address compatibility, LNURL payments and NWC interoperability, including LaWallet. Strict DNSSEC validation for BIP353 remains in place. Eligible unsigned domains require explicit opt-in and payment confirmation. Historical fiat references are integrated into backend-scoped privacy cleanup. Existing wallets, settings and history are retained. Android Companion remains at version 1.2.2.\n\n[Full release notes](https://github.com/Alex71btc/lndk-pay/releases/tag/v0.4.4)`,

    de_DE: `Genauere historische Fiat-Bewertungen, dauerhaft gespeicherte Kursreferenzen und verbesserte CSV-Exporte. Verbesserte Lightning-Adresskompatibilität, LNURL-Zahlungen und NWC-Kompatibilität einschließlich LaWallet. Die strikte DNSSEC-Prüfung für BIP353 bleibt erhalten. Geeignete unsignierte Domains erfordern eine ausdrückliche Freigabe und Zahlungsbestätigung. Historische Fiat-Referenzen werden bei der backendbezogenen Datenbereinigung berücksichtigt. Wallets, Einstellungen und Historie bleiben erhalten. Android Companion bleibt auf Version 1.2.2.\n\n[Vollständige Versionshinweise](https://github.com/Alex71btc/lndk-pay/releases/tag/v0.4.4)`,

    es_ES: `Valoraciones fiat históricas más precisas, referencias de precios persistentes y exportaciones CSV mejoradas. Mayor compatibilidad con direcciones Lightning, pagos LNURL y NWC, incluido LaWallet. Se mantiene la validación DNSSEC estricta de BIP353. Los dominios sin firma compatibles requieren autorización y confirmación explícitas. Las referencias fiat se incluyen en la limpieza de datos por backend. Se conservan las carteras, los ajustes y el historial. Android Companion permanece en la versión 1.2.2.\n\n[Notas completas de la versión](https://github.com/Alex71btc/lndk-pay/releases/tag/v0.4.4)`,

    fr_FR: `Valorisations fiat historiques plus précises, références de prix persistantes et exports CSV améliorés. Meilleure compatibilité avec les adresses Lightning, les paiements LNURL et NWC, notamment LaWallet. La validation DNSSEC stricte de BIP353 est maintenue. Les domaines non signés compatibles nécessitent une autorisation et une confirmation explicites. Les références fiat sont intégrées au nettoyage des données par backend. Les portefeuilles, paramètres et historiques sont conservés. Android Companion reste en version 1.2.2.\n\n[Notes de version complètes](https://github.com/Alex71btc/lndk-pay/releases/tag/v0.4.4)`,

    pl_PL: `Dokładniejsze historyczne wyceny fiat, trwałe referencje kursowe i ulepszony eksport CSV. Lepsza zgodność adresów Lightning, płatności LNURL i NWC, w tym LaWallet. Ścisła walidacja DNSSEC dla BIP353 pozostaje aktywna. Obsługiwane niepodpisane domeny wymagają wyraźnej zgody i potwierdzenia płatności. Historyczne referencje fiat są uwzględniane podczas usuwania danych danego backendu. Portfele, ustawienia i historia pozostają zachowane. Android Companion pozostaje w wersji 1.2.2.\n\n[Pełne informacje o wydaniu](https://github.com/Alex71btc/lndk-pay/releases/tag/v0.4.4)`,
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
