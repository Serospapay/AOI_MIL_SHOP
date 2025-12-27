'use client'

import Link from 'next/link'
import { CATEGORY_LABELS, PRODUCT_CATEGORIES } from '@/lib/constants/categories'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  const footerLinks = {
    catalog: [
      { href: '/products', label: 'Всі товари' },
      { href: `/products?category=${PRODUCT_CATEGORIES.CLOTHING}`, label: CATEGORY_LABELS[PRODUCT_CATEGORIES.CLOTHING] },
      { href: `/products?category=${PRODUCT_CATEGORIES.ARMOR}`, label: CATEGORY_LABELS[PRODUCT_CATEGORIES.ARMOR] },
      { href: `/products?category=${PRODUCT_CATEGORIES.ACCESSORIES}`, label: CATEGORY_LABELS[PRODUCT_CATEGORIES.ACCESSORIES] },
    ],
    info: [
      { href: '/orders', label: 'Мої замовлення' },
      { href: '/wishlist', label: 'Wishlist' },
      { href: '/cart', label: 'Кошик' },
    ],
    company: [
      { href: '#', label: 'Про нас' },
      { href: '#', label: 'Доставка та оплата' },
      { href: '#', label: 'Гарантія' },
      { href: '#', label: 'Контакти' },
    ],
  }

  return (
    <footer className="bg-stealth-black border-t border-stealth-olive/30 mt-auto">
      <div className="container-tactical">
        {/* Main Footer Content */}
        <div className="py-4 md:py-5 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
          {/* Brand Section */}
          <div className="col-span-2 md:col-span-1">
            <Link 
              href="/" 
              className="inline-block mb-1.5 text-base font-black text-white hover:text-stealth-olive transition-colors duration-300 tracking-tactical uppercase font-display"
            >
              MIL-SPEC<span className="text-stealth-olive">_</span>SHOP
            </Link>
            <p className="text-xs text-gray-400 leading-snug mb-2">
              Військовий одяг та тактичне спорядження найвищої якості.
            </p>
            <div className="text-[10px] text-gray-500 font-mono leading-tight">
              <div>STATUS: OPERATIONAL</div>
              <div>VERSION: 1.0.0</div>
            </div>
          </div>

          {/* Catalog Links */}
          <div>
            <h3 className="text-xs font-black text-gray-100 uppercase tracking-wider mb-1.5 font-display">
              Каталог
            </h3>
            <ul className="space-y-1">
              {footerLinks.catalog.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-xs text-gray-400 hover:text-stealth-olive transition-colors duration-300 block leading-tight"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info Links */}
          <div>
            <h3 className="text-xs font-black text-gray-100 uppercase tracking-wider mb-1.5 font-display">
              Користувачу
            </h3>
            <ul className="space-y-1">
              {footerLinks.info.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-xs text-gray-400 hover:text-stealth-olive transition-colors duration-300 block leading-tight"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links & Contacts */}
          <div>
            <h3 className="text-xs font-black text-gray-100 uppercase tracking-wider mb-1.5 font-display">
              Інформація
            </h3>
            <ul className="space-y-1 mb-2">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-xs text-gray-400 hover:text-stealth-olive transition-colors duration-300 block leading-tight"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="text-[10px] text-gray-500 font-mono leading-tight pt-1.5 border-t border-stealth-olive/20">
              <div>EMAIL: info@milspec.com</div>
              <div>TEL: +380 XX XXX XX XX</div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-stealth-olive/20 py-2 md:py-2.5">
          <div className="flex flex-col md:flex-row items-center justify-between gap-2">
            <div className="text-[10px] text-gray-500 font-mono text-center md:text-left leading-tight">
              © {currentYear} MIL-SPEC_SHOP. Всі права захищені.
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="#"
                className="text-[10px] text-gray-500 hover:text-stealth-olive transition-colors duration-300 font-mono leading-tight"
              >
                ПРАВИЛА
              </Link>
              <span className="text-gray-600">|</span>
              <Link
                href="#"
                className="text-[10px] text-gray-500 hover:text-stealth-olive transition-colors duration-300 font-mono leading-tight"
              >
                ПОЛІТИКА
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

