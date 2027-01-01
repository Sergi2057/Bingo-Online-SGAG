# 🎱 Bingo Online SGAG

Bingo para jugar en familia, cada uno desde su móvil. Un ordenador hace de pantalla y saca las bolas; los demás entran con un enlace o escaneando un QR. No hay que instalar nada en el móvil ni crear cuentas.

> ### 📱 ¡El cartón se puede ver a pantalla completa y en horizontal!
> Toca **⛶ Grande** (arriba a la derecha) y pon el móvil de lado.
> Cambia un poco entre [Android](#android) y [iPhone](#iphone).

**Contenido**

- [Descargar y arrancar](#descargar-y-arrancar)
- [Para jugar desde el móvil](#para-jugar-desde-el-móvil)
- [Pantalla completa en horizontal](#-pantalla-completa-en-horizontal)
- [Reglas](#reglas)
- [Para quien lleva la partida](#para-quien-lleva-la-partida)
- [Marcador de la noche](#marcador-de-la-noche)
- [Temáticas](#temáticas)
- [Si algo falla](#si-algo-falla)

---

## Descargar y arrancar

Solo lo hace **una persona**, en un ordenador con Windows o Mac. Los demás solo necesitan el enlace o el QR que salga en su pantalla.

1. Instala **Node.js** desde [nodejs.org](https://nodejs.org) (versión **LTS**), con las opciones por defecto.
2. En esta página de GitHub, pulsa **Code → Download ZIP**.
3. **Descomprime el ZIP** en una carpeta. Si abres los archivos sin descomprimir, no funciona.
4. Haz doble clic en el archivo que os convenga:

| Cómo jugáis | Windows | Mac |
| --- | --- | --- |
| Con datos móviles o cada uno en su wifi | `INICIAR-INTERNET.bat` | `iniciar-internet.command` |
| Todos en el mismo wifi | `INICIAR-WIFI.bat` | `iniciar-wifi.command` |

La primera vez hace falta internet, porque descarga lo que necesita. Pruébalo antes del día de la partida.

Al ser un archivo descargado, Windows o Mac pueden pedirte confirmación antes de abrirlo.

---

## Para jugar desde el móvil

1. **Entra** escaneando el QR de la pantalla o con el enlace que te manden.
2. **Escribe tu nombre** y elige **1, 2 o 3 cartones**.
3. Pulsa **🎅 Entrar en la sala**.
4. **Espera en la sala** hasta que empiece la partida. Ahí ves quién ha entrado. Si te has equivocado, pulsa **✏️ Cambiar nombre o cartones**; una vez empezada la partida ya no se puede.
5. **Toca tus números** cuando salgan. No se marcan solos.
6. **No hay que cantar nada.** La línea y el bingo saltan solos al tocar el último número que te falta.

Arriba ves la última bola, las cinco anteriores y si se juega a línea o a bingo.

**Conviene saber**

- Si tocas un número que aún no ha salido, no se marca y te avisa.
- Si se te pasa un número, puedes tocarlo más tarde, mientras siga la partida.
- Si recargas la página o pierdes la cobertura, vuelves a entrar solo, con tu nombre, tus cartones y tus números marcados.
- Si llegas con la partida empezada, también puedes entrar y marcar los números que ya han salido.

---

## 📱 Pantalla completa en horizontal

Así el cartón ocupa casi toda la pantalla y los números se tocan mejor. El botón **⛶ Grande** aparece después de entrar en la sala.

**Antes de nada, desactiva el bloqueo de giro del móvil.** Si está puesto, la pantalla no gira al ponerlo de lado.

### Android

1. Toca **⛶ Grande**, arriba a la derecha. Desaparece la barra con la dirección.
2. **Pon el móvil de lado.** El cartón llena la pantalla y la bola queda a la izquierda.
3. Si tienes 2 o 3 cartones, desliza para ver los demás.

Para volver, toca **✕ Salir**.

### iPhone

El iPhone no deja que una web se ponga a pantalla completa con un botón, así que hay dos formas. Abre el enlace en **Safari**.

**Forma rápida**

1. Toca **⛶ Grande**, arriba a la derecha.
2. **Pon el móvil de lado.**
3. **Desliza hacia arriba** para que Safari esconda la barra.

Para volver, toca **✕ Salir**.

**Forma completa: sin barra en toda la partida**

1. Entra en la sala con tu nombre y tus cartones.
2. Debajo de los cartones, toca **📱 Quitar la barra del todo**.
3. **Sin cerrar ese aviso**, pulsa **Compartir** en Safari (puede estar dentro de **⋯**).
4. Elige **Añadir a pantalla de inicio**. Si sale **Abrir como app web**, déjalo activado.
5. Abre el bingo desde el **icono nuevo**. Sigues con tu nombre y tus cartones.
6. **Pon el móvil de lado.** Aquí no hace falta tocar «Grande»: ya se abre así.

> Hazlo en la sala de espera, antes de que empiece la partida. El icono vale mientras no cambie el enlace: si otro día os mandan uno nuevo, borra el icono y repite los pasos.

---

## Reglas

- Es el bingo español de **90 bolas**. Cada cartón tiene 3 filas y 15 números.
- Primero se juega a **línea**: una fila completa de un mismo cartón.
- Después se juega a **bingo**: un cartón entero.
- Hay un ganador de línea y uno de bingo por partida.
- Si dos personas completan con la misma bola, **gana quien antes toque el número**.

---

## Para quien lleva la partida

### Arrancar

Haz doble clic en el archivo de arranque que toque ([cuál elegir](#descargar-y-arrancar)).

Se abre una **ventana negra, que no hay que cerrar**, y a los pocos segundos la pantalla del bingo con el QR. Si no se abre sola, entra en <http://localhost:3000/pantalla> desde ese mismo ordenador.

- **Por internet**, el enlace **cambia cada vez que arrancas**. Mándalo cuando el bingo ya esté abierto. Puede tardar un par de minutos en funcionar.
- **Por wifi**, si Windows pregunta por el firewall, pulsa **Permitir**.

### Dirigir la partida

1. Espera a que entren todos. Los nombres aparecen en la lista de jugadores.
2. Pulsa **▶ Iniciar partida**.
3. Saca las bolas una a una con **🎱 Sacar bola**, o pulsa **⏵ Automático** y elige cada cuántos segundos (5, 8, 10, 15 o 20).
4. Cuando alguien hace línea, sale su nombre con confeti y **el automático se para**. Vuelve a pulsarlo para seguir a por el bingo.
5. Al terminar, pulsa **🔄 Crear otra partida**. La lista se vacía y todos vuelven a elegir nombre y cartones, con el mismo enlace.

**Crear otra partida** también sirve a media partida, pero antes pide confirmación.

### Marcador de la noche

Al terminar cada partida sale, en la pantalla y en los móviles, cuántos **bingos** y **líneas** lleva cada uno entre todas las partidas. Mientras se juega no se ve.

- Va primero quien más bingos tiene; si empatan, quien más líneas.
- Reconoce a cada uno **por su nombre**, sin importar las mayúsculas. Entrad siempre con el mismo: «Carmen» y «Carmen G.» cuentan como dos personas.
- Se conserva aunque se cierre el bingo, y empieza de cero si pasan más de 12 horas.
- **Ver el tablero** lo aparta para mirar los números que han salido. **Poner a cero** lo borra.

### Temáticas

Arriba, en la pantalla del ordenador, eliges el aspecto del bingo:

| Temática | Fondo | Bolas |
| --- | --- | --- |
| 🎄 Navidad | Noche con nieve | Adornos de árbol |
| 🏖️ Verano | Playa con palmera, olas y burbujas | Pelotas de playa |
| 🔥 Chimenea | Salón de ladrillo con fuego y chispas | Brasas |
| 🎃 Halloween | Casa encantada, luna y murciélagos | Calabazas |

- Cambia a la vez en la pantalla y en **todos los móviles**.
- Puedes cambiarla en cualquier momento, también a media partida: nadie pierde sus cartones ni sus números.
- El ordenador recuerda la última que usaste para la próxima vez.

### Botones y teclas

| Botón | Tecla | Qué hace |
| --- | --- | --- |
| ▶ Iniciar partida | Espacio | Empieza con los que estén en la sala |
| 🎱 Sacar bola | Espacio | Saca la siguiente bola |
| ⏵ Automático / ⏸ Pausar | A | Saca bolas solo, o lo detiene |
| 🔊 Voz | | Activa o quita la voz que lee los números y los premios |
| ⛶ Pantalla completa | F | Agranda la pantalla del bingo, ideal para la tele |
| 🔄 Crear otra partida | | Empieza de cero con todos otra vez en la entrada |

- El tablero del 1 al 90 muestra todos los números que han salido.
- Un nombre **tachado** es alguien desconectado. Con doble clic lo quitas de la lista, pero ya no podrá recuperar sus cartones.
- Solo se puede dirigir la partida desde el ordenador que tiene el bingo abierto.

### Apagar el bingo

Cierra la ventana negra.

### Si el bingo se cierra a media partida

La partida se guarda sola. Vuelve a abrir el bingo igual que antes y sigue donde estaba: mismos cartones, números marcados, bolas y temática.

1. Jugando **por internet**, el enlace es nuevo: que todos **escaneen otra vez el QR** de la pantalla.
2. Cada uno **toca su nombre** en «¿Ya estabas jugando?» y recupera sus cartones.
3. La pantalla dice cuántos faltan por volver. Cuando estén todos, sigue sacando bolas. El automático vuelve parado.

Jugando **por wifi**, si el enlace no ha cambiado, los móviles vuelven a entrar solos.

- Si prefieres empezar de cero, pulsa **🔄 Crear otra partida**.
- Solo se guarda una partida empezada. Si se cierra en la sala de espera, hay que volver a entrar.
- Una partida de hace más de 12 horas no se recupera.

---

## Si algo falla

| Qué pasa | Qué hacer |
| --- | --- |
| El enlace de internet no abre | Espera un minuto y recarga. Comprueba que es el último enlace: los anteriores dejan de servir. |
| No abre por wifi | El móvil tiene que estar en el mismo wifi, sin usar datos. Si sigue igual, arranca con `INICIAR-INTERNET`. |
| La pantalla no gira | Desactiva el bloqueo de giro del móvil. |
| No veo el botón ⛶ Grande | Aparece al entrar en la sala. Si abriste el bingo desde el icono del iPhone, no sale porque ya está en grande. |
| En el iPhone sigue saliendo la barra | Desliza hacia arriba, o usa **Quitar la barra del todo**. |
| Pone «Reconectando…» | Se ha ido la conexión. Espera: vuelves a entrar solo. Si tarda mucho, escanea otra vez el QR de la pantalla. |
| Dice que el puerto 3000 está ocupado | Ya hay otro bingo abierto. Cierra la otra ventana negra. |
| Se corta internet en el ordenador | Si el enlace no vuelve, cierra la ventana negra y arranca otra vez. La partida [sigue donde estaba](#si-el-bingo-se-cierra-a-media-partida). |

---

## Licencia

[MIT](LICENSE): puedes usarlo, modificarlo y compartirlo, siempre que conserves el aviso de autoría.
