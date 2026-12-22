import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
    const res = NextResponse.next()
    const supabase = createMiddlewareClient({ req, res })

    // 세션 정보를 가져와서 쿠키를 갱신합니다.
    const { data: { session } } = await supabase.auth.getSession()

    const { pathname } = req.nextUrl

    // 보호된 경로 확인
    const protectedRoutes = [
        '/sosaeng-manager-77',
        '/reviews',
        '/services',
        '/diet-diagnosis',
        '/sasang-diagnosis',
        '/musculoskeletal-diagnosis',
        '/growth-simulator'
    ]

    const isProtected = protectedRoutes.some(route => pathname.startsWith(route))

    if (isProtected) {
        // IP 제한 체크 (관리자 경로만)
        if (pathname.startsWith('/sosaeng-manager-77') && pathname !== '/sosaeng-manager-77/login') {
            const allowedIps = (process.env.ALLOWED_ADMIN_IPS?.split(',') || [])
                .map(ip => ip.trim())
                .filter(ip => ip.length > 0);
            const clientIp = req.headers.get('x-forwarded-for') || req.ip;

            if (allowedIps.length > 0 && clientIp && !allowedIps.includes(clientIp)) {
                console.warn(`Unauthorized IP access attempt: ${clientIp}`);
                return new NextResponse('Access Denied: Unauthorized IP', { status: 403 });
            }
        }

        // 로그인 페이지 제외
        if (pathname === '/sosaeng-manager-77/login' || pathname === '/auth/login') {
            return res
        }

        if (!session) {
            // 로그인되지 않은 경우 로그인 페이지로 리다이렉트
            const loginUrl = pathname.startsWith('/sosaeng-manager-77') ? '/sosaeng-manager-77/login' : '/auth/login'
            const redirectUrl = req.nextUrl.clone()
            redirectUrl.pathname = loginUrl
            // 원래 가려던 페이지를 query parameter로 전달 (로그인 후 이동을 위해)
            redirectUrl.searchParams.set('next', pathname)
            return NextResponse.redirect(redirectUrl)
        }
    }

    return res
}

export const config = {
    matcher: [
        '/sosaeng-manager-77/:path*',
        '/reviews/:path*',
        '/services/:path*',
        '/diet-diagnosis/:path*',
        '/sasang-diagnosis/:path*',
        '/musculoskeletal-diagnosis/:path*',
        '/growth-simulator/:path*'
    ]
}
