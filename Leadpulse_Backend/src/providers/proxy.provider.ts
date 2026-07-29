import { Injectable } from '@nestjs/common';
import { env } from '@/config';

@Injectable()
export class ProxyProvider {
    private proxies: string[] = env.PROXY_LIST;
    private currentIndex = 0;

    getRandomProxy(): string | undefined {
        if (this.proxies.length === 0) return undefined;

        const proxy = this.proxies[Math.floor(Math.random() * this.proxies.length)];
        return proxy;
    }

    getNextProxy(): string | undefined {
        if (this.proxies.length === 0) return undefined;

        const proxy = this.proxies[this.currentIndex];
        this.currentIndex = (this.currentIndex + 1) % this.proxies.length;
        return proxy;
    }

    addProxy(proxy: string) {
        if (!this.proxies.includes(proxy)) {
            this.proxies.push(proxy);
        }
    }

    removeProxy(proxy: string) {
        this.proxies = this.proxies.filter(p => p !== proxy);
    }

    getProxyCount(): number {
        return this.proxies.length;
    }
}
