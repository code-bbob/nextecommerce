'use client';

import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import Cookies from 'js-cookie';
import { logout } from '@/redux/accessSlice';

export function useLogout() {
  const router = useRouter();
  const dispatch = useDispatch();
  return () => {
    Cookies.remove('accessToken');
    Cookies.remove('refreshToken');
    dispatch(logout());
    router.push('/auth/login');
  };
}
