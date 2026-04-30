import { cache } from 'react';
import { notFound } from 'next/navigation';
import { Type, Layers } from 'lucide-react';
import React from 'react';

import { PageContent } from '@/app/dashboard/admin/page-builder/utils';
import { AllForms, AllFormsKeys } from '@/components/all-form/all-form-index/all-form';
import { AllSections, AllSectionsKeys } from '@/components/all-section/all-section-index/all-sections';

import CartSidebar from '@/app/cart/cartSidebar';

import { getAllPages } from './api/page-builder/v1/controller';
import AmarCartHomePage from './products/productsComponents';

interface PageApiResponse {
  data: {
    pages: NormalizedPage[];
    total: number;
    page: number;
    limit: number;
  };
  message: string;
  status: number;
}

interface NormalizedPage {
  _id: string;
  pageName: string;
  path: string;
  isActive?: boolean;
  content: PageContent[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const COMPONENT_MAP: Record<string, { collection: any; keys: string[]; label: string; icon: React.ElementType }> = {
  form: { collection: AllForms, keys: AllFormsKeys, label: 'Forms', icon: Type },
  section: { collection: AllSections, keys: AllSectionsKeys, label: 'Sections', icon: Layers },
};

const getCachedAllPages = cache(async (): Promise<NormalizedPage[]> => {
  try {
    const pagesData = (await getAllPages()) as unknown as PageApiResponse;

    if (pagesData && Array.isArray(pagesData.data.pages)) {
      return getNormalizedPages(pagesData.data.pages.filter(i => i.isActive));
    }
    return [];
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return [];
  }
});
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getNormalizedPages(rawPages: any[]): NormalizedPage[] {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const flattenPages = (list: any[]): NormalizedPage[] => {
    let results: NormalizedPage[] = [];
    list.forEach(item => {
      const norm: NormalizedPage = {
        ...item,
        _id: item._id,
        pageName: item.pageName || item.pageTitle || 'Untitled',
        path: (item.path || item.pagePath || '#').startsWith('/') ? item.path || item.pagePath : '/' + (item.path || item.pagePath),
        content: item.content || [],
      };
      results.push(norm);

      if (item.subPage && Array.isArray(item.subPage)) {
        results = [...results, ...flattenPages(item.subPage)];
      }
    });
    return results;
  };
  return flattenPages(rawPages);
}

const SSRItemRenderer = ({ item }: { item: PageContent }) => {
  if (!item.type || !COMPONENT_MAP[item.type]) return null;

  const mapEntry = COMPONENT_MAP[item.type];
  const config = mapEntry ? mapEntry.collection[item.key] : null;

  if (!mapEntry || !config) return null;

  let ComponentToRender;
  if (item.type === 'form') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ComponentToRender = (config as any).FormField;
  } else {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ComponentToRender = (config as any).query;
  }

  if (!ComponentToRender) return null;

  return (
    <div className="w-full">
      {item.type !== 'form' ? (
        <ComponentToRender data={JSON.stringify(item.data)} />
      ) : (
        <div className="pointer-events-auto">
          <ComponentToRender data={item.data} />
        </div>
      )}
    </div>
  );
};

export async function generateMetadata() {
  const pages = await getCachedAllPages();
  const homePage = pages.find(p => p.path === '/');

  if (!homePage) {
    return { title: 'Home' };
  }

  return {
    title: homePage.pageName,
    description: homePage.description || 'Welcome to our website',
  };
}

export default async function HomePage() {
  const pages = await getCachedAllPages();

  const homePage = pages.find(p => p.path === '/');

  if (!homePage) {
    notFound();
  }

  const items: PageContent[] = Array.isArray(homePage.content) ? homePage.content : [];

  return (
    <main className="min-h-screen w-full bg-slate-950 pt-[80px]">
      <CartSidebar />
      {items.length === 0 ? (
        <div className="flex min-h-[50vh] flex-col items-center justify-center space-y-4 text-slate-500">
          <p className="text-lg font-medium">Home Page Found</p>
          <p className="text-sm">But it has no content configured yet.</p>
        </div>
      ) : (
        <div className="flex w-full flex-col">
          {items.map((item, index) => {
            if (index === 1) {
              return (
                <div key={item.id || index}>
                  <AmarCartHomePage />
                  <SSRItemRenderer item={item} />
                </div>
              );
            } else {
              return <SSRItemRenderer key={item.id || index} item={item} />;
            }
          })}
        </div>
      )}
    </main>
  );
}
