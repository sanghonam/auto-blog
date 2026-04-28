import type { Metadata } from "next";
import { Prose } from "@/components/ui/prose";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "소개",
  description: "블로그 소개 및 편집 방침.",
};

export default function AboutPage() {
  return (
    <main id="main-content" className="mx-auto w-full max-w-[var(--content-width)] px-6">
      <section className="pb-16 pt-16 sm:pt-20">
        <Prose>
          <h1>소개</h1>

          <p>
            이 블로그는 기술과 지식을 기록하고 공유하기 위한 독립 출판물입니다.
            소프트웨어 엔지니어링, 웹 개발, 시스템 설계, 그리고 기술 생태계에 대한
            깊이 있는 글을 다룹니다.
          </p>

          <h2>편집 방침</h2>

          <p>
            모든 글은 정확성과 실용성을 최우선으로 합니다. 독자가 실제 업무와
            학습에 바로 적용할 수 있는 내용을 지향하며, 단순한 정보 나열이 아닌
            맥락과 원리를 함께 전달하고자 합니다.
          </p>

          <p>
            코드 예제는 실제 동작하는 코드를 기반으로 하며, 가능한 한 재현 가능한
            형태로 제공합니다. 특정 기술이나 도구에 대한 평가는 객관적인 기준과
            실제 사용 경험을 바탕으로 작성합니다.
          </p>

          <h2>기술 스택</h2>

          <p>
            이 블로그는 Next.js와 Cloudflare Pages를 기반으로 구축되었습니다.
            콘텐츠는 구조화된 데이터베이스에서 관리되며, 검색 엔진 최적화와
            접근성을 고려하여 설계되었습니다.
          </p>

          <h2>연락</h2>

          <p>
            오류 신고, 주제 제안, 또는 기타 문의 사항이 있으시면 언제든지
            연락해 주세요.
          </p>
        </Prose>
      </section>
    </main>
  );
}
