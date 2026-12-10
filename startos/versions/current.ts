import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'
import { runConfigWriter } from '../utils'

export const current = VersionInfo.of({
  version: '0.4.3:0',

  releaseNotes: {
    en_US: `Important upgrade notice: strict DNSSEC validation is now enabled by default for outgoing BIP353 payments. If an existing BIP353 address stops working, check the recipient domain's DNSSEC configuration. For eligible unsigned domains, enable 'Allow unsigned BIP353 addresses (not recommended)' in Setup and save. Explicit payment confirmation is required. Invalid or unavailable DNSSEC proofs remain blocked.\n\nNew Lightning Address Manager, improved Wallet Manager, configurable homepage payment targets, LND channel liquidity, improved QR codes and receiving workflows. Android Companion 1.2.2 adds native QR scanning, zoom, torch, tap-to-focus, independent fiat settings and improved pairing. Enhanced payment security, privacy, reliability and StartOS integration. Existing wallet connections, addresses, history, settings and Companion pairings are retained during normal upgrades.`,

    de_DE: `Wichtiger Update-Hinweis: Ausgehende BIP353-Zahlungen verwenden standardmäßig eine strikte DNSSEC-Prüfung. Falls eine bisher funktionierende BIP353-Adresse nicht mehr funktioniert, prüfe die DNSSEC-Konfiguration der Empfängerdomain. Für geeignete unsignierte Domains kannst du im Setup unsignierte BIP353-Adressen erlauben und die Einstellung speichern. Jede solche Zahlung muss ausdrücklich bestätigt werden. Ungültige oder nicht verfügbare DNSSEC-Nachweise bleiben gesperrt.\n\nNeuer Lightning Address Manager, verbesserter Wallet Manager, konfigurierbare Startseite, LND-Kanalliquidität und verbesserte QR- und Empfangsfunktionen. Android Companion 1.2.2 bietet einen nativen QR-Scanner mit Zoom, Taschenlampe und Touch-Fokus, unabhängige Fiat-Einstellungen und verbessertes Pairing. Verbesserte Zahlungssicherheit, Privatsphäre, Zuverlässigkeit und StartOS-Integration. Bestehende Wallet-Verbindungen, Adressen, Historie, Einstellungen und Companion-Kopplungen bleiben bei regulären Updates erhalten.`,

    es_ES: `Aviso importante de actualización: la validación DNSSEC estricta está activada por defecto para los pagos BIP353 salientes. Si una dirección deja de funcionar, comprueba la configuración DNSSEC del dominio del destinatario. Para dominios sin firma compatibles, permite las direcciones BIP353 sin firma en la configuración y guarda los cambios. Cada pago requiere confirmación explícita. Las pruebas DNSSEC inválidas o no disponibles siguen bloqueadas.\n\nNuevo Lightning Address Manager, Wallet Manager mejorado, página de inicio configurable, liquidez de canales LND y mejoras en los códigos QR y la recepción. Android Companion 1.2.2 incluye escáner QR nativo, zoom, linterna, enfoque táctil, configuración fiat independiente y vinculación mejorada. Mayor seguridad, privacidad, fiabilidad e integración con StartOS. Las conexiones de cartera, direcciones, historial, ajustes y vinculaciones se conservan durante las actualizaciones normales.`,

    fr_FR: `Avis important de mise à jour : la validation DNSSEC stricte est activée par défaut pour les paiements BIP353 sortants. Si une adresse cesse de fonctionner, vérifiez la configuration DNSSEC du domaine du destinataire. Pour les domaines non signés compatibles, autorisez les adresses BIP353 non signées dans les paramètres et enregistrez. Chaque paiement nécessite une confirmation explicite. Les preuves DNSSEC invalides ou indisponibles restent bloquées.\n\nNouveau Lightning Address Manager, Wallet Manager amélioré, page d'accueil configurable, liquidité des canaux LND et améliorations des QR codes et de la réception. Android Companion 1.2.2 propose un scanner QR natif, zoom, lampe torche, mise au point tactile, devise fiat indépendante et association améliorée. Sécurité, confidentialité, fiabilité et intégration StartOS renforcées. Les connexions aux portefeuilles, adresses, historiques, paramètres et associations sont conservés lors des mises à jour normales.`,

    pl_PL: `Ważna informacja o aktualizacji: ścisła walidacja DNSSEC jest domyślnie włączona dla wychodzących płatności BIP353. Jeśli adres przestanie działać, sprawdź konfigurację DNSSEC domeny odbiorcy. Dla obsługiwanych niepodpisanych domen zezwól w ustawieniach na niepodpisane adresy BIP353 i zapisz zmiany. Każda taka płatność wymaga wyraźnego potwierdzenia. Nieprawidłowe lub niedostępne dowody DNSSEC pozostają blokowane.\n\nNowy Lightning Address Manager, ulepszony Wallet Manager, konfigurowalna strona główna, płynność kanałów LND oraz ulepszone kody QR i odbieranie płatności. Android Companion 1.2.2 oferuje natywny skaner QR, zoom, latarkę, dotykowe ustawianie ostrości, niezależną walutę fiat i ulepszone parowanie. Lepsze bezpieczeństwo, prywatność, niezawodność i integracja ze StartOS. Połączenia portfeli, adresy, historia, ustawienia i parowania pozostają zachowane podczas standardowych aktualizacji.`,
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
