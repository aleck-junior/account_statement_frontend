# Transaction Statement Search Application

A modern, high-performance React application for searching and analyzing transaction statements with advanced features including virtualized tables, multiple export formats, and real-time notifications.

## 🚀 Features

- **Advanced Search**: Search transactions by MSISDN/account number with date range filtering
- **Virtualized Tables**: High-performance table rendering using react-virtuoso for large datasets
- **Multiple Export Formats**: Export data as PDF, Excel, CSV, TXT, and XML
- **Real-time Notifications**: Toast notifications for user feedback
- **Dark/Light Theme**: Built-in theme support with Tailwind CSS
- **Responsive Design**: Mobile-first responsive interface
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Loading States**: Visual feedback during data operations

## 🛠️ Tech Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Virtualization**: React Virtuoso
- **Notifications**: React Hot Toast
- **HTTP Client**: Fetch API with custom client

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Modern web browser

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd statementsui_v3
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file in the root directory:

```env
VITE_REACT_APP_API_BASE=http://localhost:9000
VITE_REACT_APP_FETCH_BASE=http://localhost:9005
```

### 4. Start the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5174`

### 5. Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## 📖 Usage

### Searching Transactions

1. **Enter MSISDN**: Input the mobile station international subscriber directory number (e.g., 263771234567)
2. **Set Date Range**: Optionally specify start and end dates for the search
3. **Click Search**: The application will fetch and display matching transactions
4. **View Results**: Results are displayed in a virtualized table for optimal performance

### Exporting Data

The application supports multiple export formats:

- **PDF**: Document format for reports
- **Excel**: Spreadsheet format (.xlsx)
- **CSV**: Comma-separated values for data analysis
- **TXT**: Plain text format
- **XML**: Structured data format

Click any export button to download the current search results in the selected format.

### Navigation

- Use the search form to find transactions
- Results are displayed in a scrollable, virtualized table
- Export options are available when data is loaded
- Toast notifications provide feedback for all operations

## 🏗️ Project Structure

```
src/
├── components/          # React components
│   ├── Header.tsx      # Application header
│   ├── SearchForm.tsx  # Main search interface with results
│   └── TransactionTable.tsx # Transaction display component
├── hooks/              # Custom React hooks
│   ├── useTheme.ts     # Theme management
│   └── useToast.ts     # Toast notification hook
├── services/           # API and utility services
│   ├── apiClient.ts    # HTTP client and endpoints
│   ├── exportService.ts # Export functionality
│   └── transactionService.ts # Transaction-related services
├── types/              # TypeScript type definitions
│   └── transaction.ts  # Transaction and search interfaces
└── utils/              # Utility functions
    └── exportUtils.ts  # Export helper functions
```

## 🔧 Configuration

### API Endpoints

The application connects to the following endpoints:

- **Statements API**: `${FETCH_BASE}/api/fetch` - Fetches transaction data
- **Export API**: `${FETCH_BASE}/api/fetch` - Handles data exports

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_REACT_APP_API_BASE` | Base URL for API calls | Empty |
| `VITE_REACT_APP_FETCH_BASE` | Base URL for data fetching | `http://localhost:9005` |

## 🎨 Customization

### Styling

The application uses Tailwind CSS for styling. Custom styles can be modified in:

- `src/index.css` - Global styles and Tailwind imports
- `tailwind.config.js` - Tailwind configuration

### Theme

The application supports both light and dark themes. Theme switching can be implemented by extending the `useTheme` hook.

## 🧪 Development

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

### Code Quality

- TypeScript for type safety
- ESLint for code linting
- Prettier for code formatting (recommended)

## 🚀 Deployment

### Build Process

1. Run `npm run build`
2. Deploy the `dist` folder to your web server
3. Configure your server to serve `index.html` for all routes (SPA routing)

### Environment Setup

Ensure your production environment has the correct API endpoints configured in the environment variables.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 API Documentation

### Search Endpoint

**GET** `${FETCH_BASE}/api/fetch`

**Parameters:**
- `msisdn` (string, required): MSISDN/account number
- `fromDate` (string, optional): Start date (YYYY-MM-DD)
- `toDate` (string, optional): End date (YYYY-MM-DD)
- `format` (string, required): Response format (`json`, `csv`, `txt`, `xlsx`)

**Response:**
```json
{
  "columns": [
    {"dataKey": "id", "label": "ID", "width": 120},
    {"dataKey": "amount", "label": "Amount", "width": 120, "numeric": true}
  ],
  "rows": [
    {"id": "1", "amount": "100.00", "date": "2024-01-01"}
  ]
}
```

## 🐛 Troubleshooting

### Common Issues

1. **API Connection Failed**
   - Check if the backend server is running
   - Verify the API endpoints in environment variables
   - Check browser console for CORS errors

2. **Export Not Working**
   - Ensure the backend export endpoint is functional
   - Check file permissions in the browser
   - Verify the data format is supported

3. **Performance Issues**
   - The virtualized table handles large datasets efficiently
   - If issues persist, check the browser's memory usage
   - Consider reducing the date range for searches

### Debug Mode

Set the browser console to view detailed API request/response logs:

```javascript
// In browser console
localStorage.setItem('debug', 'true');
```

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- React Virtuoso for high-performance table virtualization
- Lucide React for beautiful icons
- Tailwind CSS for utility-first styling
- React Hot Toast for elegant notifications

## 📞 Support

For support, please contact the development team or create an issue in the repository.

---

**Version**: 1.0.0
**Last Updated**: 2024
