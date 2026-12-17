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

Each setup guide links to the ZIP and its `.zip.sha256` file in the same GitHub release. Use both files from a single public build. The language selector also switches the source archive and repository. Keep filenames and capitalization intact.

[Tlachihuani 1.8.0](tlachihuani-website.md) is the optional Windows companion. Its [SHA-256 file](../public/downloads/Tlachihuani_Release_v1.8.0_Win11x64.zip.sha256) matches the published Windows ZIP. The [13 December notes](tlamatini-2.1.1.md) cover HandGI upgrades and how Tlamatini distinguishes typed and spoken input.
