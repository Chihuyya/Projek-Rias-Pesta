import React from 'react'
import { BerandaPage } from './components/wireframe/BerandaPage'
import { CekPesananPage } from './components/wireframe/CekPesananPage'
import {
  DataAcaraPage,
  type CreatedOrderContext,
} from './components/wireframe/DataAcaraPage'
import { DetailPaketPage } from './components/wireframe/DetailPaketPage'
import { GaleriPage } from './components/wireframe/GaleriPage'
import { InvoicePage } from './components/wireframe/InvoicePage'
import { KatalogPage } from './components/wireframe/KatalogPage'
import { KeranjangPage } from './components/wireframe/KeranjangPage'
import { PesananBerhasilPage } from './components/wireframe/PesananBerhasilPage'
import { RincianPesananPage } from './components/wireframe/RincianPesananPage'
import { WebAdsShell } from './components/wireframe/WebAdsShell'
import { getKatalog } from './lib/api'
import {
  bacaKeranjang,
  hapusDariKeranjang,
  kosongkanKeranjang,
  tambahKeKeranjang,
  ubahJumlahItem,
} from './lib/cart'
import type {
  CartItem,
  InvoiceResponse,
  KatalogResponse,
  PesananAksesResponse,
} from './lib/types'
import type { AppRoute, SelectedCatalogItem } from './lib/wireframeData'

export default function App() {
  const [route, setRoute] = React.useState<AppRoute>('beranda')
  const [katalog, setKatalog] = React.useState<KatalogResponse | null>(null)
  const [selectedItem, setSelectedItem] =
    React.useState<SelectedCatalogItem | null>(null)

  const [cart, setCart] = React.useState<CartItem[]>(() => bacaKeranjang())
  const [createdOrderCtx, setCreatedOrderCtx] =
    React.useState<CreatedOrderContext | null>(null)
  const [activeOrder, setActiveOrder] =
    React.useState<PesananAksesResponse | null>(null)
  const [activeWhatsapp, setActiveWhatsapp] = React.useState<string>('')
  const [activeInvoice, setActiveInvoice] =
    React.useState<InvoiceResponse | null>(null)

  const [lookupPrefill, setLookupPrefill] = React.useState({
    nomor: '',
    whatsapp: '',
    autoLookup: false,
  })

  React.useEffect(() => {
    getKatalog()
      .then((res) => setKatalog(res))
      .catch(() => {
        // Beranda fallback cards tetap tampil bila katalog gagal dimuat
      })
  }, [])

  const navigate = React.useCallback((next: AppRoute) => {
    setRoute(next)
    if (next !== 'cek-pesanan') {
      setLookupPrefill((prev) =>
        prev.autoLookup ? { ...prev, autoLookup: false } : prev
      )
    }
    // scroll ke atas diurus oleh PageTransition + Lenis (src/motion)
  }, [])

  const handleSelectItem = (item: SelectedCatalogItem) => {
    setSelectedItem(item)
    navigate('detail-paket')
  }

  const handleAddToCart = (incoming: Omit<CartItem, 'jumlah'>) => {
    const res = tambahKeKeranjang(cart, incoming)
    setCart(res.items)
    navigate('keranjang')
  }

  const handleUpdateQty = (
    tipe: CartItem['tipe'],
    id: number,
    delta: number
  ) => {
    setCart((prev) => ubahJumlahItem(prev, tipe, id, delta))
  }

  const handleRemoveCartItem = (tipe: CartItem['tipe'], id: number) => {
    setCart((prev) => hapusDariKeranjang(prev, tipe, id))
  }

  const totalUnitInCart = cart.reduce((sum, item) => sum + item.jumlah, 0)

  return (
    <WebAdsShell
      route={route}
      cartCount={totalUnitInCart}
      onNavigate={navigate}
    >
      {route === 'beranda' && (
        <BerandaPage
          katalog={katalog}
          onNavigate={navigate}
          onSelectItem={handleSelectItem}
        />
      )}

      {(route === 'katalog' || route === 'katalog-kosong') && (
        <KatalogPage
          empty={route === 'katalog-kosong'}
          onNavigate={navigate}
          onSelectItem={handleSelectItem}
        />
      )}

      {route === 'detail-paket' && (
        <DetailPaketPage
          selectedItem={selectedItem}
          onNavigate={navigate}
          onAddToCart={handleAddToCart}
        />
      )}

      {route === 'keranjang' && (
        <KeranjangPage
          items={cart}
          onNavigate={navigate}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveCartItem}
        />
      )}

      {route === 'data-acara' && (
        <DataAcaraPage
          items={cart}
          onNavigate={navigate}
          onOrderCreated={(ctx) => {
            setCreatedOrderCtx(ctx)
            setCart(kosongkanKeranjang())
            setLookupPrefill({
              nomor: ctx.created.nomor_pesanan,
              whatsapp: ctx.whatsapp,
              autoLookup: false,
            })
            navigate('pesanan-berhasil')
          }}
        />
      )}

      {route === 'pesanan-berhasil' && createdOrderCtx && (
        <PesananBerhasilPage
          orderCtx={createdOrderCtx}
          onNavigate={navigate}
          onCheckOrder={(nomor, whatsapp) => {
            setLookupPrefill({ nomor, whatsapp, autoLookup: true })
            navigate('cek-pesanan')
          }}
        />
      )}

      {route === 'cek-pesanan' && (
        <CekPesananPage
          initialNomor={lookupPrefill.nomor}
          initialWhatsapp={lookupPrefill.whatsapp}
          autoLookup={lookupPrefill.autoLookup}
          onFound={(order, whatsapp) => {
            setActiveOrder(order)
            setActiveWhatsapp(whatsapp)
            setActiveInvoice(null)
            navigate('rincian-dp')
          }}
        />
      )}

      {(route === 'rincian-dp' || route === 'pelunasan') && activeOrder && (
        <RincianPesananPage
          order={activeOrder}
          whatsapp={activeWhatsapp}
          onOrderUpdated={(updated) => setActiveOrder(updated)}
          onOpenInvoice={(invoice) => {
            setActiveInvoice(invoice)
            navigate('invoice')
          }}
          onNavigate={navigate}
        />
      )}

      {route === 'invoice' && activeInvoice && (
        <InvoicePage
          invoice={activeInvoice}
          order={activeOrder}
          whatsapp={activeWhatsapp}
          onNavigate={navigate}
        />
      )}

      {route === 'galeri' && <GaleriPage onNavigate={navigate} />}
    </WebAdsShell>
  )
}
