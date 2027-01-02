# Tlamatini 2.5.1 and Tlachihuani 1.15.0

31 December 2026 · XAIHT · Angela López Mendoza

Historical record: the latest released versions are now [Tlamatini 2.5.2 and Tlachihuani 1.15.0](tlamatini-2.5.2.md).

Registro histórico: las últimas versiones publicadas son [Tlamatini 2.5.2 y Tlachihuani 1.15.0](tlamatini-2.5.2.md).

## When the time is over, the program stops

When an agent runs a program and reaches its time limit, Tlamatini closes that program and
everything it started, also in its own window. The message gives the real limit and the text
written before it is kept.

Three entries in `config.json` serve all the agents:

| Entry | Starting value | For |
| --- | --- | --- |
| `command_timeout_seconds` | 24 hours | Your own commands, scripts and queries |
| `quick_task_timeout_seconds` | 5 minutes | Short tasks, such as SSH, Docker or Git |
| `long_task_timeout_seconds` | 30 minutes | Firmware builds, LaTeX and other long tasks |

For one run, say the limit in the chat, for example “Use Executer to run this script, timeout
900”, or set it on the agent in your flow. The longest limit is one week. Nmapper and Discoverer
scans that keep writing results may run longer.

Long scripts and copies also work better. The chat keeps waiting for a script that prints a line
now and then, and a question in the chat no longer closes a running flow. In a flow, Undo right
after Delete brings an agent back with its settings.

## Cuando se acaba el tiempo, el programa se detiene

Cuando un agente ejecuta un programa y llega a su tiempo límite, Tlamatini cierra ese programa y
todo lo que inició, también en su propia ventana. El mensaje da el límite real y se conserva el
texto escrito antes.

Tres entradas en `config.json` sirven a todos los agentes:

| Entrada | Valor inicial | Para |
| --- | --- | --- |
| `command_timeout_seconds` | 24 horas | Tus propios comandos, scripts y consultas |
| `quick_task_timeout_seconds` | 5 minutos | Tareas cortas, como SSH, Docker o Git |
| `long_task_timeout_seconds` | 30 minutos | Compilaciones de firmware, LaTeX y otras tareas largas |

Para una sola ejecución, di el límite en el chat, por ejemplo «Usa Executer para ejecutar este
script, timeout 900», o escríbelo en el agente de tu flujo. El límite más largo es de una semana.
Los escaneos de Nmapper y Discoverer que siguen escribiendo resultados pueden durar más.

Los scripts y las copias largas también funcionan mejor. El chat sigue esperando a un script que
imprime una línea de vez en cuando, y una pregunta en el chat ya no cierra un flujo en marcha. En
un flujo, Deshacer justo después de Eliminar devuelve el agente con sus ajustes.

## Catalog and companion

The catalog is the same as in [2.5.0](tlamatini-2.5.0.md): 95 workflow agents, 136 editable
prompts, 76 chat launchers among 119 built-in tools, and 29 skills. Tlachihuani-Controller works
as described there. The [companion notes](tlachihuani-website.md) describe Tlachihuani 1.15.0.

## Windows 11 x64

| Edition | Windows download | Website checksum |
| --- | --- | --- |
| English | [Tlamatini_Release_v2.5.1_Win11x64.zip](https://github.com/XAIHT/Tlamatini/releases/download/v2.5.1/Tlamatini_Release_v2.5.1_Win11x64.zip) | [SHA-256](https://xaiht.org/api/downloads/Tlamatini_Release_v2.5.1_Win11x64.zip.sha256) |
| Español | [Tlamatini-Spanish_Release_v2.5.1_Win11x64.zip](https://github.com/XAIHT/Tlamatini-Spanish/releases/download/v2.5.1/Tlamatini-Spanish_Release_v2.5.1_Win11x64.zip) | [SHA-256](https://xaiht.org/api/downloads/Tlamatini-Spanish_Release_v2.5.1_Win11x64.zip.sha256) |
| Tlachihuani | [Tlachihuani_Release_v1.15.0_Win11x64.zip](https://github.com/XAIHT/Tlachihuani/releases/download/v1.15.0/Tlachihuani_Release_v1.15.0_Win11x64.zip) | [SHA-256](https://xaiht.org/api/downloads/Tlachihuani_Release_v1.15.0_Win11x64.zip.sha256) |

Each checksum route uses the GitHub digest for that exact release asset. Upload the three ZIP
files to their GitHub releases and verify each digest before deploying this version of the site.
[Checksum behavior](tlamatini-2.2.0.md#windows-11-x64) and [account settings](tlamatini-2.3.0.md)
still apply.
