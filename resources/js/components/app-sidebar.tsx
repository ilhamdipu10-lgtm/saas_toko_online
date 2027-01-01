import { Link, usePage } from '@inertiajs/react';
import { LayoutGrid, Plus, ShieldCheck } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types';

export function AppSidebar() {
    const page = usePage();
    const auth = page.props.auth as
        | { user?: { is_admin?: boolean }; store_id?: string | null }
        | undefined;
    const isAdmin = Boolean(auth?.user?.is_admin);
    const storeId = auth?.store_id ?? null;
    const homeHref = isAdmin
        ? '/admin/stores'
        : storeId
          ? `/stores/${storeId}`
          : '/stores/create';

    const mainNavItems: NavItem[] = isAdmin
        ? [
              {
                  title: 'Panel Super Admin',
                  href: '/admin/stores',
                  icon: ShieldCheck,
              },
          ]
        : storeId
          ? [
                {
                    title: 'Kelola Toko',
                    href: `/stores/${storeId}`,
                    icon: LayoutGrid,
                },
            ]
          : [
                {
                    title: 'Buat Toko Pertama',
                    href: '/stores/create',
                    icon: Plus,
                },
            ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={homeHref} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
