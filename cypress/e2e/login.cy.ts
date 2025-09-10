describe('Login Page', () => {
  it('should display login form and navigate to chat on login', () => {
    cy.visit('/');
    cy.get('h4').should('contain', 'Login');
    cy.get('input').should('have.length', 2);
    cy.get('button').should('contain', 'Login');
    cy.get('input').first().type('test@example.com');
    cy.get('input').last().type('password123');
    cy.get('button').click();
    cy.url().should('include', '/chat');
  });
});
