# Arduino Uno browser serial setup

The Hardware Integration page connects to the Arduino directly with the browser Web Serial API. No serial server is needed. Use Chrome or Edge on HTTPS (or localhost), connect the Uno over USB, and close Arduino IDE's Serial Monitor before connecting so it does not hold the COM port open.

## Wiring

| Component | Arduino Uno |
| --- | --- |
| LDR module D0 | D8 |
| LED | D9 |
| I2C LCD SDA | A4 |
| I2C LCD SCL | A5 |
| I2C LCD VCC / GND | 5V / GND |

## Firmware

The example sketch is [`hardware/arduino/automatic_light/automatic_light.ino`](../hardware/arduino/automatic_light/automatic_light.ino). Install a `LiquidCrystal_I2C` library in Arduino IDE, select **Arduino Uno** and the board's COM port, then upload it. The sketch uses LCD address `0x27`; change it to `0x3F` if that matches your LCD backpack.

It reads the digital LDR output on D8 and follows the specified polarity: `1` means dark and turns the D9 LED on; `0` means light and turns it off. The LCD shows the matching condition and LED status. Serial is configured to 9600 baud and emits exactly one `0` or `1` per line.

## Connect from the dashboard

Open **Dashboard → Hardware Integration** and click **Connect Arduino**. Choose the Uno in the browser's serial-port prompt. The dashboard parses complete newline-terminated `0` and `1` readings, derives the condition and LED state, and marks data offline if readings stop for 15 seconds. Disconnect from that page before unplugging the board when possible.

Web Serial exposes a browser-selected device rather than a COM name to application code. The browser chooser is the port selection UI; the page displays USB identifiers when the browser provides them.
