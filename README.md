# EcoPantri - Surplus Food Marketplace

A modern web application connecting stores with surplus food to conscious consumers, helping reduce food waste while making sustainability affordable.

## Features

### For Customers
- Browse surplus food items from local stores
- Real-time search and filtering
- Shopping cart management
- Secure checkout process
- Order tracking
- Profile management

### For Stores
- Dashboard with key metrics
- Add and manage food listings
- Order management
- Store profile customization
- Real-time inventory updates

## Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **Lucide React** - Icon library

### Backend
- **Supabase** - Backend as a Service
  - PostgreSQL database
  - Authentication
  - Row Level Security
  - Real-time subscriptions
  - Rate limiting

## Getting Started

### Prerequisites
- Node.js 18+ installed
- A Supabase account

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Ecopantri
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# Copy the example file
cp .env.example .env

# Edit .env with your Supabase credentials
```

4. Set up Supabase database:
- Follow the instructions in `SUPABASE_SETUP.md`
- Run the SQL scripts in your Supabase dashboard

5. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Project Structure

```
Ecopantri/
├── src/
│   ├── components/
│   │   ├── layout/          # Navigation, Logo, etc.
│   │   ├── payment/         # Payment components
│   │   └── ui/              # Reusable UI components
│   ├── pages/
│   │   ├── customer/        # Customer-facing pages
│   │   └── store/           # Store-facing pages
│   ├── services/            # API service layer
│   │   ├── authService.ts
│   │   ├── foodService.ts
│   │   ├── orderService.ts
│   │   └── storeService.ts
│   ├── lib/
│   │   └── supabase.ts      # Supabase client
│   ├── types/               # TypeScript type definitions
│   ├── i18n/                # Internationalization
│   ├── views/               # Main views
│   └── App.tsx              # Main app component
├── supabase/
│   ├── schema.sql           # Database schema
│   └── rate-limiting.sql    # Rate limiting config
├── public/                  # Static assets
└── README.md
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Features in Detail

### Authentication
- Email/password authentication
- User profiles (customer/store)
- Secure session management
- Password reset functionality

### Rate Limiting
- Prevents API abuse
- Configurable limits per endpoint
- Automatic cleanup of old records
- Monitoring dashboard

### Security
- Row Level Security (RLS) on all tables
- Environment variable protection
- Secure authentication flow
- Input validation

### Internationalization
- English and Bahasa Malaysia support
- Easy language switching
- Extensible translation system

## Environment Variables

Create a `.env` file with:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Database Schema

### Tables
- `profiles` - User information
- `stores` - Store details
- `food_items` - Surplus food listings
- `orders` - Customer orders
- `api_rate_limits` - Rate limiting tracking

See `supabase/schema.sql` for full schema details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues and questions:
- Check `SUPABASE_SETUP.md` for backend setup
- Review the code documentation
- Open an issue on GitHub

## Roadmap

- [ ] Real-time order updates
- [ ] Push notifications
- [ ] Image upload for food items
- [ ] Advanced search filters
- [ ] Store analytics dashboard
- [ ] Mobile app (React Native)
- [ ] Payment integration (Stripe)
- [ ] Review and rating system
- [ ] Loyalty program
- [ ] Multi-language support expansion

## Acknowledgments

- Design inspired by foodpanda.com
- Icons by Lucide
- Images from Unsplash

---

Made with ❤️ for a sustainable future
