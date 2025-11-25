# Vector Attractiveness Test

## 1. Opis Projektu

Aplikacja internetowa służąca do przeprowadzania testów atrakcyjności wektorowej. Projekt składa się z dwóch głównych modułów:

- **vector-core**: Serwer backendowy napisany w TypeScript, uruchamiany w środowisku Deno. Odpowiada za logikę biznesową oraz komunikację z danymi.
- **vector-ui**: Interfejs użytkownika stworzony w oparciu o bibliotekę SolidJS i narzędzie Vite. Zapewnia responsywną i szybką obsługę testów.

Całość została zaprojektowana z myślą o wydajności i nowoczesnych standardach webowych.

---

## 2. Instrukcja Uruchomienia

Poniżej znajduje się instrukcja przygotowania środowiska i uruchomienia aplikacji.

### Krok 1: Instalacja Deno

Aby uruchomić projekt, wymagane jest środowisko **Deno**.

1. Otwórz **PowerShell**.
2. Wklej i wykonaj poniższe polecenie:

```powershell
irm https://deno.land/install.ps1 | iex
```

3. Po zakończeniu instalacji **zamknij i otwórz ponownie terminal**, aby odświeżyć zmienne środowiskowe.

### Krok 2: Uruchomienie Backend (vector-core)

W nowym terminalu wykonaj następujące kroki:

1. Przejdź do katalogu `vector-core`:
   ```bash
   cd vector-core
   ```

2. Zainstaluj zależności:
   ```bash
   deno i
   ```

3. Skonfiguruj zmienne środowiskowe:
   ```bash
   copy .env.example .env
   ```

4. Uruchom serwer:
   ```bash
   deno run --allow-all src/server.ts
   ```

**Backend powinien teraz działać.** Nie zamykaj tego terminala.

### Krok 3: Uruchomienie Frontend (vector-ui)

Otwórz **drugi terminal** (nie zamykaj pierwszego) i wykonaj kroki:

1. Przejdź do katalogu `vector-ui` (zakładając, że jesteś w głównym katalogu projektu):
   ```bash
   cd vector-ui
   ```

2. Zainstaluj zależności:
   ```bash
   deno i
   ```

3. Uruchom tryb deweloperski:
   ```bash
   deno run dev
   ```

4. W terminalu zobaczysz adres lokalny (np. `http://localhost:5173/`).
   **Skopiuj ten adres i wklej go do paska adresu w przeglądarce.**

---

**Gotowe! Aplikacja powinna być teraz dostępna w Twojej przeglądarce.**
