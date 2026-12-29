import { Channel } from '@/page/channel'
import { getChannelForSeo } from '@/page/channel/api/get-channel-for-seo';
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

// Дефолтная заглушка (если канал не найден или ошибка API)
const DEFAULT_SEO = {
    title: 'Каталог каналов',
    description: 'Каналы и сообщества для рекламы',
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const { channel } = await getChannelForSeo(slug);

    if (!channel) {
        return {
            title: 'Канал не найден',
            description: 'Запрашиваемый канал не существует'
        }
    }

    const baseUrl = 'https://sway-media.ru';
    const canonical = `${baseUrl}/channel/${slug}`;

    return {
        title: channel.name,
        description: channel.description || DEFAULT_SEO.description,
        openGraph: {
            title: channel.name,
            description: channel.description || DEFAULT_SEO.description,
            url: canonical,
            images: [
                {
                    url: channel.image || '',
                    width: 200,
                    height: 200,
                    alt: channel.name,
                }
            ],
            type: 'article',
        },
        alternates: {
            canonical,
        },
    }
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const { missing } = await getChannelForSeo(slug);

    // Настоящий ответ 404, чтобы поисковики убрали страницу из выдачи
    if (missing) {
        notFound();
    }

    return <Channel slug={slug} />
}