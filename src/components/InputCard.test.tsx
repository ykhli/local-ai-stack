import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from '@jest/globals';
import InputCard from './InputCard';

describe('InputCard', () => {
  it('renders the form element correctly', () => {
    render(<InputCard />);

    const form = document.querySelector('form');
    expect(form).toBeInTheDocument();
    expect(form).toHaveClass('mx-auto');
    expect(form).toHaveClass('mt-16');
    expect(form).toHaveClass('flex');
    expect(form).toHaveClass('max-w-3xl');
    expect(form).toHaveClass('gap-x-4');
  });

  it('renders the input field with correct attributes', () => {
    render(<InputCard />);

    const input = screen.getByRole('textbox');
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('id', 'website-link');
    expect(input).toHaveAttribute('name', 'link');
    expect(input).toHaveAttribute('type', 'url');
    expect(input).toHaveAttribute('autoComplete', 'url');
    expect(input).toBeRequired();
    expect(input).toHaveAttribute('placeholder', 'Enter a link to a blog');
  });

  it('renders the label element correctly', () => {
    render(<InputCard />);

    const label = screen.getByText('Link');
    expect(label).toBeInTheDocument();
    expect(label).toHaveAttribute('for', 'website-link'); // Use 'for' instead of 'htmlFor' for the HTML attribute
    expect(label).toHaveClass('sr-only'); // Screen reader only
  });

  it('renders the submit button with correct attributes', () => {
    render(<InputCard />);

    const button = screen.getByRole('button', { name: /chat/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute('type', 'submit');
    expect(button).toHaveClass('rounded-md');
    expect(button).toHaveClass('bg-white');
    expect(button).toHaveClass('px-3.5');
    expect(button).toHaveClass('py-2.5');
    expect(button).toHaveClass('text-sm');
    expect(button).toHaveClass('font-semibold');
    expect(button).toHaveClass('text-gray-900');
    expect(button).toHaveClass('shadow-sm');
    expect(button).toHaveClass('hover:bg-gray-100');
    expect(button).toHaveClass('focus-visible:outline');
    expect(button).toHaveClass('focus-visible:outline-2');
    expect(button).toHaveClass('focus-visible:outline-offset-2');
    expect(button).toHaveClass('focus-visible:outline-white');
  });

  it('has the correct input field styling classes', () => {
    render(<InputCard />);

    const input = screen.getByRole('textbox');
    expect(input).toHaveClass('min-w-0');
    expect(input).toHaveClass('flex-auto');
    expect(input).toHaveClass('rounded-md');
    expect(input).toHaveClass('border-0');
    expect(input).toHaveClass('bg-white/5');
    expect(input).toHaveClass('px-3.5');
    expect(input).toHaveClass('py-2');
    expect(input).toHaveClass('text-white');
    expect(input).toHaveClass('shadow-sm');
    expect(input).toHaveClass('ring-1');
    expect(input).toHaveClass('ring-inset');
    expect(input).toHaveClass('ring-white/10');
    expect(input).toHaveClass('focus:ring-2');
    expect(input).toHaveClass('focus:ring-inset');
    expect(input).toHaveClass('focus:ring-white');
    expect(input).toHaveClass('sm:text-sm');
    expect(input).toHaveClass('sm:leading-6');
  });

  it('form element is present in the DOM', () => {
    render(<InputCard />);

    const formElement = document.querySelector('form');
    expect(formElement).toBeInTheDocument();
    expect(formElement).toHaveClass('mx-auto');
    expect(formElement).toHaveClass('mt-16');
    expect(formElement).toHaveClass('flex');
    expect(formElement).toHaveClass('max-w-3xl');
    expect(formElement).toHaveClass('gap-x-4');
  });
});