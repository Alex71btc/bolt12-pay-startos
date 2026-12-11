import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.4.4:2',

  releaseNotes: {
    en_US: `Updated the marketplace description to highlight Lightning addresses, the browser wallet, contacts, transaction history and integrations. No changes to application functionality.\n\n[Full release notes](https://github.com/Alex71btc/lndk-pay/releases/tag/v0.4.4)`,
    de_DE: `Aktualisierte Marketplace-Beschreibung mit Fokus auf Lightning-Adressen, Browser-Wallet, Kontakte, Transaktionshistorie und Integrationen. Keine Änderungen an der Anwendungsfunktionalität.\n\n[Vollständige Versionshinweise](https://github.com/Alex71btc/lndk-pay/releases/tag/v0.4.4)`,
    es_ES: `Descripción actualizada en el Marketplace para destacar las direcciones Lightning, la cartera web, los contactos, el historial y las integraciones. Sin cambios en la funcionalidad.\n\n[Notas de la versión completas](https://github.com/Alex71btc/lndk-pay/releases/tag/v0.4.4)`,
    fr_FR: `Description Marketplace actualisée pour mettre en avant les adresses Lightning, le portefeuille web, les contacts, l’historique et les intégrations. Aucun changement de fonctionnalité.\n\n[Notes de version complètes](https://github.com/Alex71btc/lndk-pay/releases/tag/v0.4.4)`,
    pl_PL: `Zaktualizowano opis w Marketplace, wyróżniając adresy Lightning, portfel w przeglądarce, kontakty, historię transakcji i integracje. Bez zmian funkcjonalności aplikacji.\n\n[Pełne informacje o wydaniu](https://github.com/Alex71btc/lndk-pay/releases/tag/v0.4.4)`,
  },

  migrations: {
    up: async () => {},
    down: IMPOSSIBLE,
  },
})
