# Backend Architecture Documentation

## 📁 Directory Structure

```
backend/
├── modules/                    # Feature-based modules (MVC pattern)
│   ├── questions/             # Question management
│   │   ├── routes.js         # Route definitions
│   │   ├── questions.controller.js  # HTTP handlers
│   │   └── questions.service.js     # Business logic
│   ├── submissions/          # Student submissions
│   ├── solutions/            # Solution generation
│   ├── feedback/             # Student feedback
│   ├── grading/              # Bulk grading
│   └── students/             # Student management
├── middleware/               # Express middleware
│   └── auth.js              # JWT authentication
├── services/                # Shared services
│   └── ai.service.js        # AI provider integration
├── config/                  # Configuration
│   └── database.js          # PostgreSQL connection pool
├── server.js               # Express app setup
├── schema.sql              # Database schema
└── package.json            # Dependencies
```

## 🏗️ Architecture Pattern: MVC with Service Layer

```
Request → Route → Controller → Service → Database
          ↓        ↓           ↓          ↓
        Middleware  HTTP      Business   Data
                   Logic      Logic
```

### Layer Responsibilities

#### 1. **Routes Layer** (`routes.js`)

- Define API endpoints
- Attach middleware (authentication, authorization)
- Delegate to controllers
- **DO NOT**: Handle business logic or database operations

**Example:**

```javascript
router.post(
  "/generate",
  requireTeacher,
  controller.generateQuestions.bind(controller),
);
```

#### 2. **Controller Layer** (`*.controller.js`)

- Handle HTTP request/response
- Input validation
- Call services for business logic
- Format HTTP responses
- **DO NOT**: Access database directly or implement business logic

**Example:**

```javascript
async generateQuestions(req, res) {
  const { subject_id, topic_id } = req.body;

  // Validation
  if (!subject_id || !topic_id) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Call service
  const result = await questionsService.generateQuestions(subject_id, topic_id);

  // Return response
  return res.status(201).json(result);
}
```

#### 3. **Service Layer** (`*.service.js`)

- Business logic implementation
- Database operations
- External API calls (AI service)
- Data transformations
- **DO NOT**: Handle HTTP-specific concerns

**Example:**

```javascript
async generateQuestions(subjectId, topicId) {
  // Business logic
  const subjectName = await this.getSubjectName(subjectId);
  const topicName = await this.getTopicName(topicId);

  // AI service call
  const questions = await aiService.generateQuestions(subjectName, topicName);

  // Database operations
  const inserted = await this.insertQuestions(questions);

  return inserted;
}
```

## 📡 API Routes Structure

### Questions Module (`/api/ai/questions`)

| Method | Endpoint              | Description            | Auth    |
| ------ | --------------------- | ---------------------- | ------- |
| POST   | `/generate`           | Generate AI questions  | Teacher |
| GET    | `/`                   | Get all questions      | Teacher |
| PATCH  | `/:id`                | Update question        | Teacher |
| PATCH  | `/publish/:contentId` | Publish/reject content | Teacher |
| GET    | `/subjects`           | Get subjects list      | Teacher |
| GET    | `/topics`             | Get topics by subject  | Teacher |

### Submissions Module (`/api/submissions`)

| Method | Endpoint        | Description                  | Auth    |
| ------ | --------------- | ---------------------------- | ------- |
| POST   | `/check-answer` | Submit answer for evaluation | Student |
| GET    | `/flagged`      | Get flagged submissions      | Teacher |

### Solutions Module (`/api/solutions`)

| Method | Endpoint       | Description       | Auth    |
| ------ | -------------- | ----------------- | ------- |
| POST   | `/generate`    | Generate solution | Teacher |
| GET    | `/:questionId` | Get solution      | All     |

### Feedback Module (`/api/feedback`)

| Method | Endpoint      | Description               | Auth    |
| ------ | ------------- | ------------------------- | ------- |
| POST   | `/:studentId` | Generate student feedback | Teacher |
| GET    | `/:studentId` | Get student feedback      | All     |

### Grading Module (`/api/ai/grading`)

| Method | Endpoint     | Description             | Auth    |
| ------ | ------------ | ----------------------- | ------- |
| GET    | `/pending`   | Get pending submissions | Teacher |
| PATCH  | `/bulk-save` | Bulk save scores        | Teacher |

### Students Module (`/api/students`)

| Method | Endpoint | Description         | Auth |
| ------ | -------- | ------------------- | ---- |
| GET    | `/`      | Get all students    | All  |
| GET    | `/:id`   | Get student details | All  |

## 🔐 Authentication & Authorization

### Middleware (`middleware/auth.js`)

**`requireAuth`**: Verifies JWT token

```javascript
router.get("/protected", requireAuth, controller.method);
```

**`requireTeacher`**: Verifies JWT + teacher role

```javascript
router.post("/admin", requireTeacher, controller.adminMethod);
```

### Implementation Details

- Uses `jsonwebtoken` package
- Token extracted from `Authorization: Bearer <token>` header
- Decoded token attached to `req.user`
- Role checked from `req.user.role`

## 🗄️ Database Access

### Connection Pool (`config/database.js`)

- Uses `pg` (node-postgres) package
- Connection pooling for performance
- Environment-based configuration

### Usage in Services

```javascript
const pool = require("../../config/database");

// Simple query
const result = await pool.query("SELECT * FROM table WHERE id = $1", [id]);

// Transaction
const client = await pool.connect();
try {
  await client.query("BEGIN");
  // ... operations ...
  await client.query("COMMIT");
} catch (err) {
  await client.query("ROLLBACK");
  throw err;
} finally {
  client.release();
}
```

## 🤖 AI Integration

### AI Service (`services/ai.service.js`)

- Centralized AI provider integration
- Uses Axios for HTTP requests
- Supports multiple providers (OpenRouter, OpenAI, Anthropic)
- Configuration via environment variables

### Usage

```javascript
const aiService = require("../services/ai.service");

const result = await aiService.generateQuestions(subjectName, topicName);
```

### Configuration

```bash
AI_BASE_URL=https://openrouter.ai/api/v1
AI_MODEL=meta-llama/llama-3.1-8b-instruct:free
AI_PROVIDER_KEY=your_key_here
AI_CONFIDENCE_THRESHOLD=0.75
```

## 📝 Code Conventions

### File Naming

- Routes: `routes.js`
- Controllers: `<module>.controller.js`
- Services: `<module>.service.js`
- Use kebab-case for all files

### Class/Function Style

- Use ES6 classes for controllers and services
- Export singletons: `module.exports = new ServiceClass()`
- Use arrow functions for async methods
- Bind methods in routes: `.bind(controller)`

### Error Handling

**Controllers:**

```javascript
try {
  const result = await service.method();
  return res.json(result);
} catch (err) {
  console.error("[endpoint] Error:", err.message);
  return res.status(500).json({ error: err.message });
}
```

**Services:**

```javascript
try {
  // Business logic
  return result;
} catch (err) {
  console.error("[serviceMethod] Error:", err.message);
  throw new Error("User-friendly error message");
}
```

### Validation

- Validate inputs in controllers
- Return 400 for missing/invalid inputs
- Return 404 for resources not found
- Return 500 for server errors

## 🚀 Getting Started

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Setup Database

```bash
psql -d lms_ai -f schema.sql
```

### 4. Start Server

```bash
# Development
npm run dev

# Production
npm start
```

## 🧪 Testing Considerations

### Unit Testing

- Test services independently (mock database)
- Test controllers (mock services)
- Test routes (integration tests)

### Example Test Structure

```
tests/
├── unit/
│   ├── services/
│   │   └── questions.service.test.js
│   └── controllers/
│       └── questions.controller.test.js
└── integration/
    └── routes/
        └── questions.routes.test.js
```

## 🔒 Security Best Practices

1. **Never expose credentials** - Use environment variables
2. **Validate all inputs** - Check for required fields, types, ranges
3. **Parameterized queries** - Prevent SQL injection
4. **HTTPS in production** - Encrypt data in transit
5. **Rate limiting** - Implement for API endpoints
6. **JWT secrets** - Use strong random strings
7. **CORS configuration** - Whitelist frontend URL
8. **Sanitize AI responses** - Validate before processing

## 📊 Performance Optimization

1. **Connection pooling** - Reuse database connections
2. **Pagination** - Use LIMIT/OFFSET for large datasets
3. **Indexing** - Add database indexes on frequently queried columns
4. **Caching** - Consider Redis for frequently accessed data
5. **Async operations** - Use async/await throughout

## 🔄 Migration from Old Structure

**Old:** `routes/ai.js`
**New:** `modules/questions/` (routes, controller, service)

**Old:** `routes/answers.js`
**New:** `modules/submissions/` (routes, controller, service)

**Old:** `pool.js`
**New:** `config/database.js`

**Old:** `aiService.js`
**New:** `services/ai.service.js`

**Old:** `auth.js`
**New:** `middleware/auth.js`

## 📚 Additional Resources

- [Express.js Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)
- [Node.js Async Patterns](https://nodejs.dev/learn)
- [PostgreSQL Node.js Driver](https://node-postgres.com/)
- [JWT Authentication](https://jwt.io/introduction)
