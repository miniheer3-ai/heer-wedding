import { createClient } from '@supabase/supabase-js'

// ⚠️  Replace these two values with your own from Supabase
// Go to supabase.com → your project → Settings → API
const SUPABASE_URL = 'https://kmhdjmzmzvbsahggjmau.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_-K3nZH89P_JN3OQJpym3tA_zLeHs6dF'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
