#include <Wire.h>
#include <LiquidCrystal_I2C.h>

// Change 0x27 to 0x3F if that is the I2C address of your LCD backpack.
LiquidCrystal_I2C lcd(0x27, 16, 2);

const uint8_t LDR_PIN = 8;  // LDR module digital output (D0)
const uint8_t LED_PIN = 9;

void setup() {
  pinMode(LDR_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);

  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("Automatic Light");
  lcd.setCursor(0, 1);
  lcd.print("Starting...");
  delay(800);
}

void loop() {
  const int ldrValue = digitalRead(LDR_PIN);
  const bool isDark = (ldrValue == 1);  // Required module logic: 1 means dark.
  const bool ledIsOn = isDark;

  digitalWrite(LED_PIN, ledIsOn ? HIGH : LOW);

  lcd.setCursor(0, 0);
  lcd.print(isDark ? "DARK DETECTED   " : "LIGHT DETECTED  ");
  lcd.setCursor(0, 1);
  lcd.print(ledIsOn ? "LED: ON         " : "LED: OFF        ");

  // The browser reads one digital value per line and derives condition and LED state.
  Serial.println(ldrValue);
  delay(100);
}
