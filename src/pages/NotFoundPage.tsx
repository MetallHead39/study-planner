import React from 'react';
import { Link } from 'react-router';
import './NotFoundPage.scss';

export const NotFoundPage: React.FC = () => {
  return (
    <section className="not-found-page">
      <div className="not-found-page__card">
        <span className="not-found-page__code">404</span>
        <h1 className="not-found-page__title">Сторінку не знайдено</h1>
        <p className="not-found-page__text">
          Запитана адреса не існує або була переміщена.
        </p>
        <Link to="/tasks" className="not-found-page__link">
          Повернутися до завдань
        </Link>
      </div>
    </section>
  );
};
