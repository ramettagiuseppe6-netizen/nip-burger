# 🍔 NIP BURGER - Smash In Town Web Application & KDS

Benvenuto in **Nip Burger - Smash In Town**, una web application completa e moderna per fast food, pub e smash burgerie, progettata per offrire un'esperienza d'ordine fluida e accattivante sia ai clienti che al personale di cucina.

---

## 🚀 Caratteristiche Principali

### 📱 Lato Cliente (Mobile-First & Desktop)
- **Modalità di Ordine Integrate**:
  - 🛍️ **Asporto**: Calcolo tempo stimato di ritiro al bancone.
  - 🛵 **Consegna a Domicilio**: Indirizzo di consegna, citofono, calcolo automatico spese di consegna (gratis sopra €25).
- **Menù Interattivo & Categorie**: Menù Panini Combo, Smash Burgers, Novità GTA VI Vice City, Sfiziosità, Bibite, Salse, Dolci.
- **Personalizzazione Avanzata del Piatto (Customizer)**:
  - Selezione formato/patty (Singolo, Doppio, Triplo Monster).
  - Rimozione ingredienti non graditi (*"Senza cipolla"*, *"Senza cetriolini"*).
  - Aggiunta extra e salse (*"Doppio Cheddar fuso"*, *"Bacon croccante"*, *"Jalapeños"*).
  - Note libere per lo chef (*"Ben cotto"*, *"Tagliare a metà"*).
- **Carrello Dinamico con Codici Sconto**:
  - Codice `NIP10` per il 10% di sconto sul primo ordine.
  - Codice `BURGER20` per il 20% di sconto promozionale.
- **Checkout Rapido & Pagamenti**:
  - 💳 **Carta di Credito / Debito** (Stripe Elements UI con validazione sicura 256-bit SSL).
  - 🍏 **Apple Pay & Google Pay** (pagamento biometrico istantaneo).
  - 💵 **Contanti** al ritiro o alla consegna.
- **Order Tracker in Tempo Reale**:
  - Monitoraggio avanzamento a 4 stadi: *Ricevuto* ➔ *Sulla Piastra* ➔ *Pronto / In Consegna* ➔ *Completato*.

---

### 👨‍🍳 Lato Cucina & Gestione (KDS - Kitchen Display System)
Accessibile in ogni momento con il pulsante **"Schermo Cucina (KDS)"** nella barra di navigazione:
- **Tabellone Comande Kanban**:
  - Divisione in tempo reale: *Da Preparare*, *Sulla Piastra*, *Pronti al Ritiro*.
  - Timer visivo con allerta ritardi (verde se <10 min, giallo se 10-20 min, rosso se oltre 20 min).
  - Evidenziazione chiara delle modifiche per il cuoco (in rosso le rimozioni, in verde gli extra).
  - Avanzamento dello stato dell'ordine con un click.
- **Segnale Acustico / Notifica**: Suono dedicato all'arrivo di nuove comande (attivabile/disattivabile).
- **Controllo Magazzino & Disponibilità Istantanea**:
  - Switch rapido per segnare piatti o ingredienti come *Esaurito* o *Attivo*.
- **Report & Analytics**:
  - Totale ordini evasi e incasso totale in tempo reale.

---

## 💻 Come Avviare l'Applicazione

### Opzione 1: Avvio Immediato (Senza dipendenze / con Ruby o Browser)
L'applicazione è pronta all'uso e non richiede installazioni pesanti:
```bash
cd "/Users/pepperametta/.gemini/antigravity/scratch/fastfood-app"
./start-server.sh
```
Oppure apri direttamente nel browser il file:
`file:///Users/pepperametta/.gemini/antigravity/scratch/fastfood-app/public/index.html`

### Opzione 2: Progetto Completo Next.js 14 + Stripe
Se desideri avviare l'applicazione in modalità server Next.js:
1. Installa le dipendenze:
   ```bash
   npm install
   ```
2. Configura le chiavi Stripe nel file `.env.local` (puoi copiare da `.env.example`):
   ```env
   STRIPE_SECRET_KEY=sk_test_...
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
   ```
3. Avvia il server di sviluppo:
   ```bash
   npm run dev
   ```
4. Visita [http://localhost:3000](http://localhost:3000).

---

## 📂 Struttura del Progetto
```
fastfood-app/
├── public/
│   └── index.html             # Web app completa interattiva (Client + KDS + Checkout)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── checkout/      # Endpoint Stripe Checkout Session
│   │   │   └── orders/        # API Gestione ordini e webhook KDS
│   │   ├── globals.css
│   │   └── layout.tsx
│   └── lib/
│       ├── stripe.ts          # Configurazione client Stripe
│       └── types.ts           # Tipi TypeScript (Order, Product, CartItem)
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── .env.example
├── start-server.sh
└── README.md
```
