Chloris AI - App Architecture GuideDocumentation Version: 1.0Status: ActiveTarget Audience: Developers & ContributorsA comprehensive guide to understanding the full-stack architecture, data flow, and key components of the Chloris AI application.1. OverviewChloris AI is a full-stack Next.js application. This unified architecture means both the frontend (user interface) and backend (server logic + database interactions) reside within a single codebase, simplifying development and deployment.System Architecture High-Level Viewgraph LR
    A[User's Browser] -->|HTTP Requests| B[Next.js Server]
    B -->|SQL Queries| C[PostgreSQL Database]
    C -->|Data| B
    B -->|HTML/JSON| A
    
    style A fill:#f9f,stroke:#333,stroke-width:2px
    style B fill:#bbf,stroke:#333,stroke-width:2px
    style C fill:#bfb,stroke:#333,stroke-width:2px
Technology StackLayerTechnologyPurposeFrontendReact + Next.jsDynamic user interface and client-side routingStylingTailwind CSSUtility-first CSS for responsive designBackendNext.js API RoutesServerless functions to handle data operationsDatabasePostgreSQL (Supabase)Relational database for storing persistent dataORMPrismaType-safe database client for TypeScriptAuthNextAuth.jsSecure authentication (OAuth, Credentials)2. Project StructureThe codebase follows the Next.js App Router conventions.chloris-app/
├── app/                    # Pages & API routes (App Router)
│   ├── page.tsx            # Homepage (/)
│   ├── login/page.tsx      # Login page (/login)
│   ├── dashboard/page.tsx  # User dashboard (/dashboard)
│   └── api/                # Backend API routes
│       ├── auth/           # Authentication endpoints ([...nextauth])
│       └── plants/         # Plant CRUD endpoints
├── components/             # Reusable UI components
│   ├── Navbar.tsx
│   ├── Hero.tsx
│   └── dashboard/          # Dashboard-specific components
│       ├── PlantGrid.tsx
│       └── AddPlantButton.tsx
├── lib/                    # Shared utilities and logic
│   ├── db.ts               # Global Prisma client instance
│   ├── auth.ts             # NextAuth configuration & callbacks
│   └── actions/            # Server Actions (RPC-style)
│       ├── auth.ts         # Login/register logic
│       └── plants.ts       # Plant management logic
└── prisma/
    └── schema.prisma       # Database schema definition
3. Communication Patterns (Frontend ↔ Backend)The application utilizes two primary methods for client-server communication.Method 1: Server Actions (Recommended)Server Actions allow React components to invoke server-side functions directly. This is the preferred method for handling form submissions and mutations.sequenceDiagram
    participant User
    participant Component as UI Component
    participant Action as Server Action
    participant DB as Database
    
    User->>Component: Clicks "Add Plant"
    Component->>Action: createPlant(formData)
    Note over Action: Runs on Server
    Action->>DB: INSERT INTO plants...
    DB-->>Action: Returns new plant data
    Action-->>Component: Returns { success: true }
    Component->>User: UI Updates (Optimistic or Refresh)
Code Example: Adding a PlantFrontend Component (components/dashboard/AddPlantButton.tsx)import { createPlant } from "@/lib/actions/plants";

function AddPlantButton() {
    const handleSubmit = async (formData: FormData) => {
        // Calls the function directly; Next.js handles the network request
        const result = await createPlant(formData); 
        if (result.success) {
            // Handle success (e.g., close modal, toast notification)
        }
    };
    
    return <form action={handleSubmit}>...</form>;
}
Server Action (lib/actions/plants.ts)"use server";  // Directive to mark this as a server-side function

export async function createPlant(formData: FormData) {
    const name = formData.get("name");
    
    // Direct database access is safe here
    const plant = await prisma.plant.create({
        data: { name, userId: session.user.id }
    });
    
    return { success: true, plant };
}
Method 2: API Routes (RESTful)Standard HTTP endpoints used for fetching data via fetch() or external integrations.Frontend Fetchasync function getMyPlants() {
    const response = await fetch("/api/plants");
    const plants = await response.json();
    return plants;
}
Backend Route (app/api/plants/route.ts)export async function GET() {
    const plants = await prisma.plant.findMany();
    return Response.json(plants);
}
4. Authentication FlowAuthentication is managed by NextAuth.js, handling session security and provider logic.sequenceDiagram
    participant User
    participant UI as Login Page
    participant Auth as NextAuth Logic
    participant DB as PostgreSQL
    
    User->>UI: Enters Credentials
    UI->>Auth: signIn("credentials", payload)
    Auth->>DB: Query User by Email
    DB-->>Auth: Return User Record + Hash
    Auth->>Auth: bcrypt.compare(input, hash)
    
    alt Passwords Match
        Auth-->>UI: Set Session Cookie (JWT)
        UI->>User: Redirect to /dashboard
    else Invalid
        Auth-->>UI: Return Error
        UI->>User: Display "Invalid Credentials"
    end
Security DetailsStorage: Passwords are hashed using bcrypt (Salted rounds: 12).Transmission: Credentials are sent over HTTPS.Session: Managed via secure, HTTP-only cookies.5. Database Schema & StorageData is persisted in PostgreSQL (via Supabase).Entity Relationship Diagram (ERD)erDiagram
    User ||--o{ Plant : owns
    User ||--o{ Session : has
    Plant ||--o{ PlantLog : has
    
    User {
        string id PK
        string email UK
        string passwordHash
        string name
        datetime createdAt
    }
    
    Plant {
        string id PK
        string userId FK "Owner"
        string name
        string species
        int healthScore
        datetime lastWatered
        int waterFrequencyDays
    }
    
    PlantLog {
        string id PK
        string plantId FK
        string type "WATER | FERTILIZE | PRUNE"
        string notes
        datetime createdAt
    }
Prisma ORM UsageWe use Prisma to interact with the database in a type-safe manner, avoiding raw SQL strings.// Example: Fetching a user's plants using Prisma
const plants = await prisma.plant.findMany({
    where: { 
        userId: currentUserId 
    },
    include: {
        logs: true // Eager load the logs relation
    }
});
6. API ReferenceThe following endpoints are available under the /api namespace.MethodEndpointDescriptionPayload/ResponseGET/api/plantsRetrieve all plants for the logged-in userResponse: Plant[]POST/api/plantsCreate a new plant entryPayload: { name, species, ... }GET/api/plants/[id]Retrieve details for a specific plantResponse: PlantPUT/api/plants/[id]Update plant details (e.g., rename)Payload: { name? }DELETE/api/plants/[id]Remove a plant permanentlyResponse: { success: boolean }GET/api/plants/[id]/logsGet care historyResponse: PlantLog[]POST/api/plants/[id]/logsRecord a care eventPayload: { type, notes }7. Key Files DirectoryFrontend (UI & Interaction)File PathDescriptionDependenciesapp/login/page.tsxEntry point for authentication.actions/auth.tsapp/dashboard/page.tsxProtected route showing user data.actions/plants.tscomponents/dashboard/PlantGrid.tsxGrid layout for plant cards.PlantCard.tsxBackend (Logic & Data)File PathDescriptionlib/db.tsSingleton instance of Prisma Client to prevent connection exhaustion.lib/auth.tsNextAuth configuration options (providers, callbacks, pages).lib/actions/plants.tsServer Actions for plant CRUD operations.prisma/schema.prismaThe source of truth for the database structure.8. Quick Reference SnippetsA. Protecting a RouteEnsure a user is authenticated before rendering sensitive pages.// app/dashboard/page.tsx
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
    const session = await auth();
    
    if (!session?.user) {
        redirect("/login");
    }
    
    return <main>Welcome back, {session.user.name}</main>;
}
B. Database OperationsCommon patterns for accessing data securely.// 1. Get User ID safely
const session = await auth();
const userId = session?.user?.id;

// 2. Complex Query
const thirstyPlants = await prisma.plant.findMany({
    where: {
        userId: userId,
        lastWatered: {
            lt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Older than 7 days
        }
    }
});
Note: For specific environment variable configurations (e.g., DATABASE_URL, NEXTAUTH_SECRET), please refer to the .env.example file in the root directory.
