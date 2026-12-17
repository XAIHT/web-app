# Tlamatini 2.2.0 · 14 December 2026

Both editions update four existing hardware agents. The catalog still has 93 workflow agents, 131 editable prompts, 117 built-in Multi-Turn tools and 29 skills.

## Choosing a board and checking firmware

1. Choose the exact board and a supported framework. ESP32er builds Arduino or native ESP-IDF projects with PlatformIO. STM32er checks the board profile and the ST-LINK programmer for PlatformIO uploads. Arduiner uses the board identifier and core you choose in Arduino CLI.
2. Build before writing to the board. For an ESPHome device, ESPHomer keeps Wi-Fi credentials and keys in `secrets.yaml` by default. Keep secrets out of chat.
3. Select the intended target for upload. For firmware that prints a build identifier, check it in the serial monitor. A successful build alone cannot confirm an upload. If you miss the expected message, check the port and baud rate before uploading again.

[English hardware guide](https://github.com/XAIHT/Tlamatini/blob/v2.2.0/docs/firmware-development.md)

## Cómo elegir la placa y comprobar el firmware

1. Selecciona la placa exacta y un entorno compatible. ESP32er compila proyectos de Arduino o ESP-IDF con PlatformIO. STM32er comprueba la placa y el programador ST-LINK para las cargas con PlatformIO. Arduiner usa el identificador de placa y el núcleo que elijas en Arduino CLI.
2. Compila antes de grabar la placa. ESPHomer guarda las credenciales de Wi-Fi y las claves en `secrets.yaml` de forma predeterminada. Evita compartirlas en el chat.
3. Confirma el destino de la carga. Si el programa envía un identificador de compilación, búscalo en el monitor serie. La compilación por sí sola no confirma la carga. Si falta el mensaje esperado, revisa el puerto y la velocidad antes de volver a cargar el firmware.

[Guía de hardware en español](https://github.com/XAIHT/Tlamatini-Spanish/blob/v2.2.0/docs/firmware-development.md)

## Windows 11 x64

| Edition | Release | Installer ZIP |
| --- | --- | --- |
| English | [v2.2.0](https://github.com/XAIHT/Tlamatini/releases/tag/v2.2.0) | `Tlamatini_Release_v2.2.0_Win11x64.zip` |
| Español | [v2.2.0](https://github.com/XAIHT/Tlamatini-Spanish/releases/tag/v2.2.0) | `Tlamatini-Spanish_Release_v2.2.0_Win11x64.zip` |

Publish each Windows ZIP with the exact filename above. The site generates its
`.zip.sha256` file on request using the SHA-256 digest GitHub records for that
asset. No separate checksum upload is required. The language selector switches
the installer, checksum, source archive and repository together.

The server looks up the edition's published tag and checks for one completed,
nonempty ZIP matching both the name and GitHub download URL. It returns one
line containing the lowercase digest, two spaces, the ZIP filename and a final
line feed. Compare it with the SHA-256 of the ZIP you built. This verifies
integrity against GitHub's copy and does not authenticate the publisher.

The server caches each digest for five minutes. If GitHub is unavailable or the
release data fails validation, the site sends HTTP 503 with a localized message
and retries on demand after three minutes. It never serves an expired digest
when a refresh fails. The installer link goes directly to GitHub throughout.

[Tlachihuani 1.8.0](tlachihuani-website.md) is the optional Windows companion. Its [SHA-256 file](../public/downloads/Tlachihuani_Release_v1.8.0_Win11x64.zip.sha256) matches the published Windows ZIP. The [13 December notes](tlamatini-2.1.1.md) cover HandGI upgrades and how Tlamatini distinguishes typed and spoken input.
