[3 tools called]

# **🎯 Complete API Integration Documentation**

## **📋 APIs Integrated in Family Tree Frontend**

Below are all the APIs we've integrated with their actual request/response payloads used in the frontend.

---

## **🔐 Authentication APIs**

### **1. Login**
```http
POST /api/token/
```

**Request Payload:**
```json
{
  "username": "admin",
  "password": "password123"
}
```

**Response:**
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "token_type": "Bearer"
}
```

**Usage:** User authentication and JWT token retrieval.

---

### **2. Create Owner Token**
```http
POST /api/token/create_owner/
```

**Request Payload:**
```json
{}
```

**Response:**
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "token_type": "Bearer"
}
```

**Usage:** Special endpoint for initial admin user creation.

---

## **👥 People Management APIs**

### **3. Add Family Member (Person)**
```http
POST /api/people/
```

**Request Payload (Frontend Implementation):**
```json
{
  "_class": "Person",
  "primary_name": {
    "_class": "Name",
    "surname_list": [
      {
        "_class": "Surname",
        "surname": "Smith"
      }
    ],
    "first_name": "John"
  },
  "gender": 1
}
```

**Response:**
```json
{
  "_class": "Person",
  "handle": "ABC123DEF456",
  "primary_name": {
    "_class": "Name",
    "surname_list": [
      {
        "_class": "Surname",
        "surname": "Smith"
      }
    ],
    "first_name": "John"
  },
  "gender": 1,
  "change": 1723456789
}
```

**Usage:** Creates new family members in the Gramps database.

---

### **4. Get All People**
```http
GET /api/people/?extend=all&profile=all
```

**Query Parameters:**
- `extend=all` - Include extended attributes
- `profile=all` - Include profile information

**Response:**
```json
[
  {
    "_class": "Person",
    "handle": "ABC123DEF456",
    "primary_name": {
      "_class": "Name",
      "surname_list": [
        {
          "_class": "Surname",
          "surname": "Smith"
        }
      ],
      "first_name": "John"
    },
    "gender": 1,
    "change": 1723456789
  }
]
```

**Usage:** Retrieves all family members for dropdowns and tree visualization.

---

### **5. Get Family Tree Data**
```http
GET /api/people/?extend=all&profile=all
GET /api/families/?extend=all
```

**Combined Response Processing:**
- **People Array:** All family members with full details
- **Families Array:** All family relationships

**Frontend Processing:**
- Builds relationship maps (parent-child, child-parent)
- Uses BFS algorithm to organize by generations
- Creates visual edges for tree rendering

---

## **👨‍👩‍👧‍👦 Family Relationship APIs**

### **6. Create Family Relationship**
```http
POST /api/families/
```

**Request Payload (Frontend Implementation):**
```json
{
  "_class": "Family",
  "father_handle": "father_person_handle",
  "mother_handle": "mother_person_handle",
  "child_ref_list": [
    {
      "_class": "ChildRef",
      "ref": "child_person_handle"
    }
  ],
  "event_ref_list": [],
  "media_list": [],
  "attribute_list": [],
  "citation_list": [],
  "note_list": [],
  "tag_list": []
}
```

**Response:**
```json
{
  "_class": "Family",
  "handle": "FAM123ABC456",
  "father_handle": "father_person_handle",
  "mother_handle": "mother_person_handle",
  "child_ref_list": [
    {
      "_class": "ChildRef",
      "ref": "child_person_handle"
    }
  ]
}
```

**Usage:** Creates parent-child relationships between existing family members.

---

### **7. Get All Families**
```http
GET /api/families/?extend=all
```

**Response:**
```json
[
  {
    "_class": "Family",
    "handle": "FAM123ABC456",
    "father_handle": "father_person_handle",
    "mother_handle": "mother_person_handle",
    "child_ref_list": [
      {
        "_class": "ChildRef",
        "ref": "child_person_handle"
      }
    ]
  }
]
```

**Usage:** Retrieves all family relationships for tree visualization.

---

## **📊 Statistics & Analytics APIs**

### **8. Get Generations Count**
```http
GET /api/people/?extend=all
GET /api/families/?extend=all
```

**Frontend Processing:**
- Analyzes people and family relationships
- Builds relationship graphs
- Calculates maximum depth (generations)
- Estimates family size and structure

**Response Structure:**
```json
{
  "generations": 5,
  "totalMembers": 24,
  "message": "Found 24 family members across 5 generations"
}
```

**Usage:** Provides family tree statistics and insights.

---

## **🎯 Frontend-Specific Payload Transformations**

### **Person Creation (Frontend Input → API Payload):**
```javascript
// Frontend Form Data
{
  first_name: "John",
  surname: "Smith", 
  gender: "1" // "1"=Male, "2"=Female, "0"=Other
}

// → API Payload
{
  "_class": "Person",
  "primary_name": {
    "_class": "Name",
    "surname_list": [{"_class": "Surname", "surname": "Smith"}],
    "first_name": "John"
  },
  "gender": 1
}
```

### **Family Creation (Frontend Input → API Payload):**
```javascript
// Frontend Form Data
{
  fatherHandle: "person_123",
  motherHandle: "person_456", 
  childHandles: ["person_789", "person_101"]
}

// → API Payload
{
  "_class": "Family",
  "father_handle": "person_123",
  "mother_handle": "person_456",
  "child_ref_list": [
    {"_class": "ChildRef", "ref": "person_789"},
    {"_class": "ChildRef", "ref": "person_101"}
  ]
}
```

---

## **🔧 Technical Details**

### **Authentication Headers:**
All API calls include:
```javascript
{
  "Authorization": "Bearer <jwt_token>",
  "Content-Type": "application/json"
}
```

### **Error Response Format:**
```json
{
  "error": {
    "code": 400,
    "message": "Validation error details"
  }
}
```

### **Success Response Format:**
```json
{
  "success": true,
  "data": { /* response data */ }
}
```

---

## **📈 API Usage Summary**

| API Endpoint | Method | Purpose | Frontend Usage |
|-------------|--------|---------|----------------|
| `/api/token/` | POST | Authentication | Login form |
| `/api/token/create_owner/` | POST | Admin creation | Initial setup |
| `/api/people/` | POST | Add person | Family member form |
| `/api/people/?extend=all` | GET | Get all people | Dropdowns, stats, tree |
| `/api/families/` | POST | Create relationship | Relationship form |
| `/api/families/?extend=all` | GET | Get all families | Tree visualization |

**Total APIs Integrated:** 6 core endpoints
**Authentication:** JWT Bearer tokens
**Data Format:** Gramps JSON schema with `_class` fields
**Multi-generational Support:** ✅ Unlimited generations
**Real-time Updates:** ✅ Auto-refresh after changes

This documentation covers all the APIs currently integrated in your family tree application! 🎉