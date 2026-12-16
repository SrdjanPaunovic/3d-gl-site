import { ref, computed, type App } from 'vue'

type Translations = {
  [key: string]: string | Translations
}

const translations: Record<string, Translations> = {
  sr: {
    nav: {
      home: 'Početna',
      faq: 'Česta pitanja',
      shop: 'Prodavnica',
      cart: 'Korpa'
    },
    hero: {
      description: 'Jedinstveni 3D štampani proizvodi za vaš dom i kancelariju',
      explore: 'Istraži'
    },
    home: {
      featured: 'Popularni proizvodi',
      featuredSubtitle: 'Naši najprodavaniji 3D štampani proizvodi',
      viewAll: 'Pogledaj sve proizvode'
    },
    features: {
      quality: 'Premium Kvalitet',
      qualityDesc: 'Visokokvalitetni 3D print sa preciznošću do 0.1mm',
      shipping: 'Brza Dostava',
      shippingDesc: 'Dostava u roku od 3-5 radnih dana',
      colors: 'Razne Boje',
      colorsDesc: 'Izaberite boju koja odgovara vašem stilu'
    },
    shop: {
      title: 'Svi proizvodi',
      subtitle: 'Pregledajte našu kolekciju 3D štampanih gadžeta i dodataka',
      addToCart: 'Dodaj u korpu',
      noProducts: 'Nema dostupnih proizvoda',
      addedToCart: 'Proizvod dodat u korpu!'
    },
    cart: {
      title: 'Korpa',
      empty: 'Vaša korpa je prazna',
      emptyMessage: 'Izgleda da još niste dodali proizvode u korpu.',
      continueShopping: 'Nastavi kupovinu',
      checkout: 'Nastavi',
      total: 'Ukupno:',
      remove: 'Ukloni'
    },
    checkout: {
      subtotal: 'Međuzbir',
      shipping: 'Dostava',
      free: 'Besplatna',
      note: 'Cena dostave može varirati u zavisnosti od kurirske službe',
      remaining: 'Još {amount} do besplatne dostave!',
      complete: 'Završite vašu porudžbinu',
      empty: 'Dodajte proizvode u korpu pre naručivanja.',
      welcome: 'Dobrodošli nazad!',
      saved: 'Pronašli smo vaše prethodno sačuvane podatke za dostavu.',
      useSaved: 'Koristi sačuvane podatke',
      newData: 'Unesi nove',
      fullName: 'Ime i prezime',
      delivery: 'Adresa za dostavu',
      street: 'Ulica i broj',
      instructions: 'Posebne instrukcije za dostavu...',
      remember: 'Zapamti moje podatke za sledeću kupovinu',
      local: 'Podaci se čuvaju samo na ovom uređaju',
      back: 'Nazad u korpu',
      sending: 'Slanje...',
      number: 'Broj narudžbine:',
      confirmation: 'Dobićete email sa potvrdom kada vaša porudžbina bude odobrena.',
      failed: 'Porudžbina nije poslata. Pokušajte ponovo.',
      more: 'Povećaj količinu',
      less: 'Smanji količinu',
      title: 'Plaćanje',
      orderSummary: 'Pregled porudžbine',
      customerInfo: 'Podaci o kupcu',
      firstName: 'Ime',
      lastName: 'Prezime',
      email: 'Email adresa',
      phone: 'Broj telefona',
      address: 'Adresa',
      city: 'Grad',
      zipCode: 'Poštanski broj',
      notes: 'Napomena (opciono)',
      cashOnDelivery: 'Plaćanje pouzećem:',
      cashOnDeliveryDesc: 'Platićete gotovinom prilikom preuzimanja.',
      placeOrder: 'Poruči',
      orderSuccess: 'Porudžbina uspešna!',
      orderSuccessMessage: 'Hvala vam na porudžbini. Primili smo vaš zahtev i uskoro ćemo vas kontaktirati radi potvrde.'
    },
    footer: {
      rights: 'Sva prava zadržana.'
    },
    admin: {
      dashboard: 'Dashboard',
      products: 'Proizvodi',
      orders: 'Porudžbine',
      viewShop: 'Pogledaj prodavnicu',
      logout: 'Odjava',
      totalProducts: 'Ukupno proizvoda',
      totalOrders: 'Ukupno porudžbina',
      pendingOrders: 'Porudžbine na čekanju',
      completedOrders: 'Završene porudžbine',
      totalRevenue: 'Ukupan prihod',
      recentOrders: 'Skorašnje porudžbine',
      viewAll: 'Pogledaj sve',
      addProduct: 'Dodaj proizvod',
      editProduct: 'Izmeni proizvod',
      productName: 'Naziv proizvoda',
      price: 'Cena',
      description: 'Opis',
      variants: 'Varijante',
      images: 'Slike',
      save: 'Sačuvaj',
      cancel: 'Otkaži',
      delete: 'Obriši',
      approve: 'Odobri',
      complete: 'Završi',
      basicInfo: 'Osnovne informacije',
      searchProducts: 'Pretraži proizvode',
      searchOrders: 'Pretraži porudžbine',
      noProducts: 'Nema proizvoda',
      noOrders: 'Nema porudžbina',
      allStatuses: 'Svi statusi',
      orderId: 'ID Porudžbine',
      customer: 'Kupac',
      items: 'Stavke',
      total: 'Ukupno',
      status: 'Status',
      date: 'Datum',
      actions: 'Akcije',
      view: 'Pregled',
      orderDetails: 'Detalji porudžbine',
      orderInfo: 'Informacije o porudžbini',
      variantName: 'Naziv varijante',
      isColorVariant: 'Varijanta boje',
      value: 'Vrednost',
      addValue: 'Dodaj vrednost',
      addVariant: 'Dodaj varijantu',
      pickColor: 'Izaberi boju',
      dropImages: 'Prevucite slike ovde',
      orClickToSelect: 'ili kliknite za izbor',
      imagesUploaded: 'Slike uspešno otpremljene',
      uploadError: 'Greška pri otpremanju',
      productCreated: 'Proizvod uspešno kreiran',
      productUpdated: 'Proizvod uspešno ažuriran',
      productDeleted: 'Proizvod uspešno obrisan',
      saveError: 'Greška pri čuvanju',
      deleteError: 'Greška pri brisanju',
      confirmDelete: 'Potvrdi brisanje',
      deleteProductConfirm: 'Da li ste sigurni da želite da obrišete proizvod "{name}"?',
      uploading: 'Otpremanje',
      edit: 'Izmeni',
      duplicate: 'Dupliraj'
    },
    product: {
      name: 'Naziv',
      description: 'Opis',
      price: 'Cena',
      stock: 'Zaliha',
      featured: 'Istaknuti proizvod'
    },
    order: {
      pending: 'Na čekanju',
      processing: 'U obradi',
      completed: 'Završeno',
      cancelled: 'Otkazano'
    },
    customer: {
      name: 'Ime',
      email: 'Email',
      phone: 'Telefon',
      address: 'Adresa',
      notes: 'Napomene'
    },
    common: {
      cancel: 'Otkaži',
      save: 'Sačuvaj',
      loading: 'Učitavanje...'
    }
  },
  en: {
    nav: {
      home: 'Home',
      faq: 'FAQ',
      shop: 'Shop',
      cart: 'Cart'
    },
    hero: {
      description: 'Unique 3D printed products for your home and office',
      explore: 'Explore'
    },
    home: {
      featured: 'Featured Products',
      featuredSubtitle: 'Our best-selling 3D printed products',
      viewAll: 'View All Products'
    },
    features: {
      quality: 'Premium Quality',
      qualityDesc: 'High-quality 3D print with precision up to 0.1mm',
      shipping: 'Fast Delivery',
      shippingDesc: 'Delivery within 3-5 business days',
      colors: 'Various Colors',
      colorsDesc: 'Choose the color that matches your style'
    },
    shop: {
      title: 'All Products',
      subtitle: 'Browse our collection of 3D printed gadgets and accessories',
      addToCart: 'Add to Cart',
      noProducts: 'No products available',
      addedToCart: 'Product added to cart!'
    },
    cart: {
      title: 'Cart',
      empty: 'Your cart is empty',
      emptyMessage: 'Looks like you haven\'t added any products yet.',
      continueShopping: 'Continue Shopping',
      checkout: 'Proceed to Checkout',
      total: 'Total:',
      remove: 'Remove'
    },
    checkout: {
      subtotal: 'Subtotal',
      shipping: 'Shipping',
      free: 'Free',
      note: 'Shipping may vary by courier.',
      remaining: 'Spend {amount} more for free shipping.',
      complete: 'Complete your order',
      empty: 'Add products to your cart before checkout.',
      welcome: 'Welcome back!',
      saved: 'Your delivery details are saved on this device.',
      useSaved: 'Use saved details',
      newData: 'Enter new details',
      fullName: 'Full name',
      delivery: 'Delivery address',
      street: 'Street and number',
      instructions: 'Delivery instructions...',
      remember: 'Remember my details for next time',
      local: 'Saved only on this device',
      back: 'Back to cart',
      sending: 'Sending...',
      number: 'Order number:',
      confirmation: 'We will email you when your order is approved.',
      failed: 'Unable to place your order. Please try again.',
      more: 'Increase quantity',
      less: 'Decrease quantity',
      title: 'Checkout',
      orderSummary: 'Order Summary',
      customerInfo: 'Customer Information',
      firstName: 'First Name',
      lastName: 'Last Name',
      email: 'Email Address',
      phone: 'Phone Number',
      address: 'Address',
      city: 'City',
      zipCode: 'ZIP Code',
      notes: 'Notes (optional)',
      cashOnDelivery: 'Cash on Delivery:',
      cashOnDeliveryDesc: 'You will pay in cash upon delivery.',
      placeOrder: 'Place Order',
      orderSuccess: 'Order Successful!',
      orderSuccessMessage: 'Thank you for your order. We have received your request and will contact you shortly to confirm.'
    },
    footer: {
      rights: 'All rights reserved.'
    },
    admin: {
      dashboard: 'Dashboard',
      products: 'Products',
      orders: 'Orders',
      viewShop: 'View Shop',
      logout: 'Logout',
      totalProducts: 'Total Products',
      totalOrders: 'Total Orders',
      pendingOrders: 'Pending Orders',
      completedOrders: 'Completed Orders',
      totalRevenue: 'Total Revenue',
      recentOrders: 'Recent Orders',
      viewAll: 'View All',
      addProduct: 'Add Product',
      editProduct: 'Edit Product',
      productName: 'Product Name',
      price: 'Price',
      description: 'Description',
      variants: 'Variants',
      images: 'Images',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      approve: 'Approve',
      complete: 'Complete',
      basicInfo: 'Basic Info',
      searchProducts: 'Search products',
      searchOrders: 'Search orders',
      noProducts: 'No products',
      noOrders: 'No orders',
      allStatuses: 'All statuses',
      orderId: 'Order ID',
      customer: 'Customer',
      items: 'Items',
      total: 'Total',
      status: 'Status',
      date: 'Date',
      actions: 'Actions',
      view: 'View',
      orderDetails: 'Order Details',
      orderInfo: 'Order Info',
      variantName: 'Variant name',
      isColorVariant: 'Color variant',
      value: 'Value',
      addValue: 'Add value',
      addVariant: 'Add variant',
      pickColor: 'Pick color',
      dropImages: 'Drop images here',
      orClickToSelect: 'or click to select',
      imagesUploaded: 'Images uploaded successfully',
      uploadError: 'Upload error',
      productCreated: 'Product created successfully',
      productUpdated: 'Product updated successfully',
      productDeleted: 'Product deleted successfully',
      saveError: 'Save error',
      deleteError: 'Delete error',
      confirmDelete: 'Confirm delete',
      deleteProductConfirm: 'Are you sure you want to delete "{name}"?',
      uploading: 'Uploading',
      edit: 'Edit',
      duplicate: 'Duplicate'
    },
    product: {
      name: 'Name',
      description: 'Description',
      price: 'Price',
      stock: 'Stock',
      featured: 'Featured product'
    },
    order: {
      pending: 'Pending',
      processing: 'Processing',
      completed: 'Completed',
      cancelled: 'Cancelled'
    },
    customer: {
      name: 'Name',
      email: 'Email',
      phone: 'Phone',
      address: 'Address',
      notes: 'Notes'
    },
    common: {
      cancel: 'Cancel',
      save: 'Save',
      loading: 'Loading...'
    }
  }
}

const currentLang = ref<string>(localStorage.getItem('lang') || 'sr')

function getNestedValue(obj: Translations, path: string): string {
  const keys = path.split('.')
  let value: unknown = obj
  
  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = (value as Record<string, unknown>)[key]
    } else {
      return path // Return key if translation not found
    }
  }
  
  return typeof value === 'string' ? value : path
}

export function useI18n() {
  const t = (key: string): string => {
    return getNestedValue(translations[currentLang.value] || translations.sr, key)
  }

  const setLanguage = (lang: string): void => {
    document.documentElement.lang = lang
    currentLang.value = lang
    localStorage.setItem('lang', lang)
  }

  const language = computed(() => currentLang.value)

  return { t, setLanguage, language }
}

// Vue plugin
export const i18n = {
  install(app: App) {
    document.documentElement.lang = currentLang.value
    app.config.globalProperties.$t = (key: string) => {
      return getNestedValue(translations[currentLang.value] || translations.sr, key)
    }
  }
}
