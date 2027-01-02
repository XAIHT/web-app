# Tlamatini 2.5.2 and Tlachihuani 1.15.1

1 January 2027 · XAIHT · Angela López Mendoza

Historical record: the latest released versions are now [Tlamatini 2.5.3 and Tlachihuani 1.15.1](tlamatini-2.5.3.md).

Registro histórico: las últimas versiones publicadas son [Tlamatini 2.5.3 y Tlachihuani 1.15.1](tlamatini-2.5.3.md).

## Work that is still going on is never cut

A copy, a build or a download can take hours or days. Tlamatini lets it finish. A general time
limit stops a program only when both things are true:

1. The limit has passed.
2. For three minutes, the program and everything it started did no work: they wrote no text, used
   no processor and moved no data.

Programs that work on another machine, such as `ssh`, `docker` and `kubectl`, are often quiet.
They stop only after 24 hours of silence. Agents that ask a slow model follow the same rule: only
silence ends the wait.

For an exact limit, say it in the chat, for example “Use Executer to run this script, timeout
900”, or set it on the agent in your flow. Then the program stops at that time, even while it is
working. The longest limit is one week.

While she waits, a line at the bottom of the chat says which agent is working and for how long,
about every 30 seconds. It goes away when the wait ends, and it is not saved in the chat.

An endless program, such as `ping -t`, no longer stops by itself. Press **Cancel** in the chat or
**Stop** in the flow.

The three entries in `config.json` from 2.5.1 stay the same, and there are no new ones:

| Entry | Starting value | For |
| --- | --- | --- |
| `command_timeout_seconds` | 24 hours | Your own commands, scripts and queries, and work over SSH, Docker or Kubernetes |
| `quick_task_timeout_seconds` | 5 minutes | Short tasks, such as Git, file copies over SCP or code checks |
| `long_task_timeout_seconds` | 30 minutes | Firmware builds, LaTeX and other long tasks |

## Un trabajo en marcha nunca se corta

Una copia, una compilación o una descarga puede durar horas o días. Tlamatini la deja terminar. Un
límite general detiene un programa solo cuando se cumplen las dos condiciones:

1. Ya pasó el límite.
2. Durante tres minutos, el programa y todo lo que inició no trabajaron: no escribieron texto, no
   usaron el procesador y no movieron datos.

Los programas que trabajan en otra máquina, como `ssh`, `docker` y `kubectl`, suelen estar
callados. Se detienen solo después de 24 horas de silencio. Los agentes que preguntan a un modelo
lento siguen la misma regla: solo el silencio termina la espera.

Si quieres un límite exacto, dilo en el chat, por ejemplo «Usa Executer para ejecutar este script,
timeout 900», o escríbelo en el agente de tu flujo. Entonces el programa se detiene en ese momento,
aunque esté trabajando. El límite más largo es de una semana.

Mientras ella espera, una línea al final del chat dice qué agente está trabajando y cuánto lleva,
más o menos cada 30 segundos. Desaparece cuando termina la espera y no se guarda en el chat.

Un programa sin fin, como `ping -t`, ya no se detiene solo. Pulsa **Cancelar** en el chat o
**Detener** en el flujo.

Las tres entradas de `config.json` de la 2.5.1 siguen iguales, y no hay entradas nuevas:

| Entrada | Valor inicial | Para |
| --- | --- | --- |
| `command_timeout_seconds` | 24 horas | Tus propios comandos, scripts y consultas, y el trabajo por SSH, Docker o Kubernetes |
| `quick_task_timeout_seconds` | 5 minutos | Tareas cortas, como Git, copias por SCP o revisiones de código |
| `long_task_timeout_seconds` | 30 minutos | Compilaciones de firmware, LaTeX y otras tareas largas |

## Catalog and companion

The catalog is the same as in [2.5.0](tlamatini-2.5.0.md): 95 workflow agents, 136 editable
prompts, 76 chat launchers among 119 built-in tools, and 29 skills. Tlachihuani-Controller works
as described there. The [companion notes](tlachihuani-website.md) describe Tlachihuani 1.15.1.

## Torrenter · Tlachihuani 1.15.1

**English.** **Remove record** keeps the files. **Erase files…** asks you to check each
working and delivered copy in XT. Review the job ID, full paths and byte sizes within two
minutes. Torrenter uses the recorded destination and skips delivered copies it cannot
prove it created. [Review the list and check the result](tlachihuani-website.md#file-erasure).

**Español.** **Remove record** conserva los archivos. **Erase files…** te pide revisar en XT
cada copia de trabajo y cada copia entregada. Comprueba el ID, las rutas completas y los
tamaños en bytes antes de que pasen dos minutos. Torrenter usa el destino registrado y
conserva las copias entregadas que no puede demostrar que creó.
[Revisa la lista y comprueba el resultado](tlachihuani-website.md#file-erasure).

## Windows 11 x64

| Edition | Windows download | Website checksum |
| --- | --- | --- |
| English | [Tlamatini_Release_v2.5.2_Win11x64.zip](https://github.com/XAIHT/Tlamatini/releases/download/v2.5.2/Tlamatini_Release_v2.5.2_Win11x64.zip) | [SHA-256](https://xaiht.org/api/downloads/Tlamatini_Release_v2.5.2_Win11x64.zip.sha256) |
| Español | [Tlamatini-Spanish_Release_v2.5.2_Win11x64.zip](https://github.com/XAIHT/Tlamatini-Spanish/releases/download/v2.5.2/Tlamatini-Spanish_Release_v2.5.2_Win11x64.zip) | [SHA-256](https://xaiht.org/api/downloads/Tlamatini-Spanish_Release_v2.5.2_Win11x64.zip.sha256) |
| Tlachihuani | [Tlachihuani_Release_v1.15.1_Win11x64.zip](https://github.com/XAIHT/Tlachihuani/releases) | [SHA-256](https://xaiht.org/api/downloads/Tlachihuani_Release_v1.15.1_Win11x64.zip.sha256) |

Each checksum route uses the GitHub digest for that exact release asset. Compare the ZIP with the checksum for its exact filename before installing.
[Checksum behavior](tlamatini-2.2.0.md#windows-11-x64) and [account settings](tlamatini-2.3.0.md)
still apply.
