import { GlobalRegistrator } from '@happy-dom/global-registrator'

process.env.VITE_API_BASE_URL = 'http://localhost:4000'

GlobalRegistrator.register()
