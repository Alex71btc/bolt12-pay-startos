import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.4.6:0',

  releaseNotes: {
    en_US: `BOLT12 Pay 0.4.6 — major feature update.

**Payments and history**
- Native incoming and outgoing AMP with LND, reusable fixed or variable AMP invoices, and persistent outgoing payment tracking with duplicate-payment protection.
- Individual AMP settlements in history, fiat accounting and CSV; improved amountless BOLT11 invoices for LND and Phoenixd.
- Android Companion 1.2.3 adds dedicated AMP receipt notifications in all five languages; existing pairing and settings are preserved.

**Setup, domains and relay**
- Simplified setup, domain management and Cloudflare zone detection; eligible StartOS primary HTTPS URLs suggest the base domain without overwriting existing settings.
- Integrated relay on a shared public domain or separate endpoint, automatic public connectivity verification and improved diagnostics.
- Improved manual BIP353 publication with persistent DNS verification; address-specific offers in Generated Offers.

**Nostr Wallet Connect**
- Independent backend selection per connection. Switch relays while preserving keys, permissions, budgets and history; safe unified configuration changes.
- Configurable inactivity auto-lock (15 minutes by default), replacing the old NWC_SESSION_TTL setting, and more readable QR codes.

**Nostr identities and notifications**
- Central Nostr sign-in in both managers using browser extensions, QR pairing, deep links or bunker links.
- Simplified address publication and removal, NIP-05 proofs via the proposed NIP-39 extension, external identity proofs, shared identity and address-specific Zap management.
- Dedicated persistent NIP-46 signer for encrypted Zap messages without storing a personal Nostr private key on the server. Signer availability and permissions still matter.

Additional usability, translation, reliability and security improvements. LNDK is unchanged. Back up your application data before updating.

[Full release notes](https://github.com/Alex71btc/lndk-pay/blob/v0.4.6/docs/release-notes-v0.4.6.md)`,
    de_DE: `BOLT12 Pay 0.4.6 — großes Funktionsupdate.

**Zahlungen und Historie**
- Native eingehende und ausgehende AMP-Zahlungen mit LND, wiederverwendbare AMP-Rechnungen mit festem oder variablem Betrag sowie dauerhafte Zahlungsverfolgung mit Schutz vor Doppelzahlungen.
- Einzelne AMP-Zahlungseingänge in Historie, Fiat-Abrechnung und CSV; verbesserte betragslose BOLT11-Rechnungen für LND und Phoenixd.
- Android Companion 1.2.3 kennzeichnet AMP-Zahlungseingänge in allen fünf Sprachen; Kopplung und Einstellungen bleiben erhalten.

**Einrichtung, Domains und Relay**
- Vereinfachte Einrichtung, Domainverwaltung und Cloudflare-Zonenerkennung. Geeignete primäre StartOS-HTTPS-Adressen schlagen die Basisdomain vor, ohne bestehende Einstellungen zu überschreiben.
- Integriertes Relay unter gemeinsamer öffentlicher Domain oder separater Adresse, automatische öffentliche Verbindungsprüfung und verbesserte Diagnose.
- Verbesserte manuelle BIP353-Veröffentlichung mit dauerhaftem DNS-Prüfstatus; adressspezifische Offers unter Generated Offers.

**Nostr Wallet Connect**
- Unabhängige Backend-Auswahl je Verbindung. Relay-Wechsel unter Erhalt von Schlüsseln, Berechtigungen, Budgets und Historie sowie sichere gemeinsame Konfigurationsänderungen.
- Einstellbare Inaktivitätssperre (standardmäßig 15 Minuten) ersetzt NWC_SESSION_TTL; besser lesbare QR-Codes.

**Nostr-Identitäten und Benachrichtigungen**
- Zentrale Nostr-Anmeldung in beiden Managern über Browser-Erweiterung, QR-Kopplung, Deep Link oder Bunker-Link.
- Vereinfachte Veröffentlichung und Entfernung, NIP-05-Nachweise über die vorgeschlagene NIP-39-Erweiterung, externe Identitätsnachweise, gemeinsame Identitäten und adressspezifische Zaps.
- Separater dauerhaft verbundener NIP-46-Signer für verschlüsselte Zap-Nachrichten ohne persönlichen Nostr-Schlüssel auf dem Server. Erreichbarkeit und Berechtigungen des Signers bleiben wichtig.

Weitere Verbesserungen bei Bedienung, Übersetzungen, Zuverlässigkeit und Sicherheit. LNDK bleibt unverändert. Sichere vor dem Update die Anwendungsdaten.

[Vollständige Versionshinweise](https://github.com/Alex71btc/lndk-pay/blob/v0.4.6/docs/release-notes-v0.4.6.md)`,
    es_ES: `BOLT12 Pay 0.4.6 — gran actualización de funciones.

**Pagos e historial**
- AMP nativo entrante y saliente con LND, facturas AMP reutilizables con importe fijo o variable y seguimiento persistente de pagos salientes con protección contra duplicados.
- Liquidaciones AMP individuales en el historial, valoración fiduciaria y CSV; mejores facturas BOLT11 sin importe con LND y Phoenixd.
- Android Companion 1.2.3 identifica los pagos AMP recibidos en los cinco idiomas y conserva la vinculación y los ajustes.

**Configuración, dominios y relay**
- Configuración simplificada, gestión de dominios y detección de zonas Cloudflare. Una URL HTTPS primaria válida de StartOS sugiere el dominio base sin sobrescribir los ajustes.
- Relay integrado en el mismo dominio público o en una dirección independiente, verificación pública automática y mejores diagnósticos.
- Publicación manual BIP353 mejorada con verificación DNS persistente y ofertas específicas de direcciones en Generated Offers.

**Nostr Wallet Connect**
- Selección independiente del backend por conexión; cambio de relay conservando claves, permisos, presupuestos e historial, con cambios de configuración seguros y conjuntos.
- Bloqueo configurable por inactividad (15 minutos por defecto), que sustituye NWC_SESSION_TTL, y códigos QR más legibles.

**Identidades Nostr y notificaciones**
- Inicio de sesión Nostr centralizado en ambos gestores mediante extensión, QR, enlace directo o enlace bunker.
- Publicación y retirada simplificadas, pruebas NIP-05 mediante la extensión NIP-39 propuesta, pruebas de identidad externa, identidades compartidas y Zaps por dirección.
- Firmante NIP-46 persistente e independiente para mensajes Zap cifrados sin guardar una clave privada Nostr personal en el servidor. Requiere disponibilidad y permisos del firmante.

Mejoras adicionales de uso, traducciones, fiabilidad y seguridad. LNDK no cambia. Haz una copia de seguridad de los datos antes de actualizar.

[Notas de la versión completas](https://github.com/Alex71btc/lndk-pay/blob/v0.4.6/docs/release-notes-v0.4.6.md)`,
    fr_FR: `BOLT12 Pay 0.4.6 — mise à jour majeure.

**Paiements et historique**
- AMP natif entrant et sortant avec LND, factures AMP réutilisables à montant fixe ou variable et suivi persistant des paiements sortants avec protection contre les doublons.
- Règlements AMP individuels dans l’historique, les valorisations fiat et le CSV ; amélioration des factures BOLT11 sans montant avec LND et Phoenixd.
- Android Companion 1.2.3 identifie les paiements AMP reçus dans les cinq langues et conserve l’association et les paramètres.

**Configuration, domaines et relais**
- Configuration simplifiée, gestion des domaines et détection des zones Cloudflare. Une URL HTTPS principale StartOS admissible suggère le domaine de base sans écraser les paramètres.
- Relais intégré sur le même domaine public ou une adresse distincte, vérification publique automatique et diagnostics améliorés.
- Publication BIP353 manuelle améliorée avec vérification DNS persistante et offres propres aux adresses dans Generated Offers.

**Nostr Wallet Connect**
- Choix indépendant du backend par connexion ; changement de relais conservant clés, autorisations, budgets et historique, avec modifications de configuration groupées et sécurisées.
- Verrouillage configurable après inactivité (15 minutes par défaut), remplaçant NWC_SESSION_TTL, et codes QR plus lisibles.

**Identités Nostr et notifications**
- Connexion Nostr centralisée dans les deux gestionnaires par extension, QR, lien direct ou lien bunker.
- Publication et retrait simplifiés, preuves NIP-05 via l’extension NIP-39 proposée, preuves d’identités externes, identités partagées et Zaps par adresse.
- Signataire NIP-46 persistant et dédié pour les messages Zap chiffrés sans stocker la clé privée Nostr personnelle sur le serveur. Disponibilité et autorisations du signataire nécessaires.

Autres améliorations d’ergonomie, de traduction, de fiabilité et de sécurité. LNDK reste inchangé. Sauvegardez les données avant la mise à jour.

[Notes de version complètes](https://github.com/Alex71btc/lndk-pay/blob/v0.4.6/docs/release-notes-v0.4.6.md)`,
    pl_PL: `BOLT12 Pay 0.4.6 — duża aktualizacja funkcjonalna.

**Płatności i historia**
- Natywne przychodzące i wychodzące płatności AMP z LND, wielokrotnego użytku faktury AMP ze stałą lub zmienną kwotą oraz trwałe śledzenie płatności wychodzących z ochroną przed duplikatami.
- Osobne rozliczenia AMP w historii, wycenach fiat i CSV; ulepszone faktury BOLT11 bez kwoty dla LND i Phoenixd.
- Android Companion 1.2.3 oznacza przychodzące płatności AMP we wszystkich pięciu językach, zachowując parowanie i ustawienia.

**Konfiguracja, domeny i relay**
- Uproszczona konfiguracja, zarządzanie domenami i wykrywanie stref Cloudflare. Odpowiedni główny adres HTTPS StartOS sugeruje domenę bazową bez nadpisywania ustawień.
- Zintegrowany relay pod wspólną domeną publiczną lub osobnym adresem, automatyczna weryfikacja publicznej łączności i lepsza diagnostyka.
- Ulepszona ręczna publikacja BIP353 z trwałym statusem weryfikacji DNS; oferty przypisane do adresów w Generated Offers.

**Nostr Wallet Connect**
- Niezależny wybór backendu dla każdego połączenia; zmiana relay z zachowaniem kluczy, uprawnień, budżetów i historii oraz bezpieczne wspólne zmiany konfiguracji.
- Konfigurowalna blokada po bezczynności (domyślnie 15 minut) zastępuje NWC_SESSION_TTL; czytelniejsze kody QR.

**Tożsamości Nostr i powiadomienia**
- Centralne logowanie Nostr w obu menedżerach przez rozszerzenie przeglądarki, kod QR, bezpośredni link lub link bunker.
- Prostsza publikacja i usuwanie, dowody NIP-05 przez proponowane rozszerzenie NIP-39, dowody tożsamości zewnętrznych, wspólne tożsamości i ustawienia Zap dla adresów.
- Osobny trwały signer NIP-46 do szyfrowanych wiadomości Zap bez przechowywania osobistego klucza prywatnego Nostr na serwerze. Wymaga dostępności i uprawnień signera.

Dalsze ulepszenia obsługi, tłumaczeń, niezawodności i bezpieczeństwa. LNDK bez zmian. Przed aktualizacją wykonaj kopię zapasową danych aplikacji.

[Pełne informacje o wydaniu](https://github.com/Alex71btc/lndk-pay/blob/v0.4.6/docs/release-notes-v0.4.6.md)`,
  },

  migrations: {
    up: async () => {},
    down: IMPOSSIBLE,
  },
})
