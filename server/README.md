# Menu Backend API

Node.js backend with Express and MongoDB for the Menu Management System.

## Setup

### Install Dependencies

```bash
cd server
npm install
```

### Environment Variables

Create a `.env` file (or use the provided connection string):

```env
PORT=5000
MONGODB_URI=mongodb+srv://sailesh:Admin%40123@cluster0.imdp3r0.mongodb.net/menu_db?retryWrites=true&w=majority
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

**Note:** The `@` symbol in the password needs to be URL encoded as `%40` in the connection string.

### Seed Database

Populate the database with initial menu data:

```bash
npm run seed
```

### Start Server

Development mode (with nodemon):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

Server will run on `http://localhost:5000`

## API Endpoints

### Health Check

- **GET** `/api/health`
  - Returns server status

### Menu Endpoints

- **GET** `/api/menu`
  - Get complete menu with restaurant, categories, and items
  - Returns: Array with restaurant info and categorized items

- **GET** `/api/menu/restaurant`
  - Get restaurant information

- **GET** `/api/menu/categories`
  - Get all categories

- **GET** `/api/menu/items`
  - Get all items
  - Query params: `categoryId`, `isVeg`, `isAvailable`

- **GET** `/api/menu/items/:id`
  - Get single item by ID

### Order Endpoints

- **POST** `/api/orders`
  - Create a new order
  - Body:
    ```json
    {
      "items": [
        {
          "id": "ITEM001",
          "name": "Veg Manchurian",
          "qty": 2,
          "isVeg": true,
          "price": 160,
          "itemId": "ITEM001"
        }
      ],
      "customerName": "John Doe", // optional
      "customerPhone": "1234567890" // optional
    }
    ```
  - Returns: Created order with order number

- **GET** `/api/orders`
  - Get all orders
  - Query params: `status` (pending, accepted, preparing, ready, completed)

- **GET** `/api/orders/status/:status`
  - Get orders by status
  - Status values: `pending`, `accepted`, `preparing`, `ready`, `completed`

- **GET** `/api/orders/:id`
  - Get single order by MongoDB ID

- **GET** `/api/orders/number/:orderNumber`
  - Get order by order number

- **PATCH** `/api/orders/:id/status`
  - Update order status
  - Body: `{ "status": "accepted" }`

- **POST** `/api/orders/:id/accept`
  - Accept order (pending → accepted)

- **POST** `/api/orders/:id/prepare`
  - Start preparing order (accepted → preparing)

- **POST** `/api/orders/:id/ready`
  - Mark order as ready (preparing → ready)

- **POST** `/api/orders/:id/complete`
  - Complete order (ready → completed)

- **POST** `/api/orders/:id/feedback`
  - Submit feedback for order
  - Body:
    ```json
    {
      "rating": 5,
      "comment": "Great food!"
    }
    ```

- **DELETE** `/api/orders/:id`
  - Delete order (cleanup)

## Order Status Flow

```
pending → accepted → preparing → ready → completed
```

## Database Models

### Restaurant
- `id` (String, unique)
- `name` (String)
- `currency` (String, default: "INR")
- `isOpen` (Boolean)
- `deliveryTime` (String)

### Category
- `id` (String, unique)
- `name` (String)
- `restaurantId` (String)

### Item
- `id` (String, unique)
- `name` (String)
- `description` (String)
- `price` (Number)
- `isVeg` (Boolean)
- `isAvailable` (Boolean)
- `image` (String)
- `categoryId` (String)
- `restaurantId` (String)
- `addons` (Array of {id, name, price})

### Order
- `orderNumber` (Number, unique, auto-generated)
- `status` (String: pending, accepted, preparing, ready, completed)
- `items` (Array of order items)
- `totalPrice` (Number)
- `restaurantId` (String)
- `customerName` (String, optional)
- `customerPhone` (String, optional)
- `feedback` (Object: {rating, comment}, optional)
- `createdAt` (Date)
- `updatedAt` (Date)

## Example Usage with Fetch

### Get Menu
```javascript
const response = await fetch('http://localhost:5000/api/menu');
const menuData = await response.json();
```

### Create Order
```javascript
const response = await fetch('http://localhost:5000/api/orders', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    items: [
      {
        id: 'ITEM001',
        name: 'Veg Manchurian',
        qty: 2,
        isVeg: true,
        price: 160,
        itemId: 'ITEM001'
      }
    ],
    customerName: 'John Doe'
  })
});
const order = await response.json();
```

### Get Orders by Status
```javascript
const response = await fetch('http://localhost:5000/api/orders/status/pending');
const orders = await response.json();
```

### Update Order Status
```javascript
const response = await fetch(`http://localhost:5000/api/orders/${orderId}/accept`, {
  method: 'POST'
});
const updatedOrder = await response.json();
```

## CORS

CORS is enabled for all origins. Adjust in `index.js` if needed.
