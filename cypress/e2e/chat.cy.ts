describe('Chat Interface', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.get('input').first().type('test@example.com');
    cy.get('input').last().type('password123');
    cy.get('button').click();
    cy.url().should('include', '/chat');
    cy.contains('Connected to chat server!').should('be.visible');
  });

  it('should display and send messages with timestamps and avatars', () => {
    cy.get('h4').should('contain', 'Conversational CRM');
    cy.get('input').type('jjnqsknkkq');
    cy.get('button').contains('Send').click();
    cy.contains('test@example.com: jjnqsknkkq').should('be.visible');
    cy.get('.MuiAvatar-root').contains('TE').should('be.visible');
    cy.contains(/test@example.com.*\d{1,2}:\d{2}/).should('be.visible');
  });

  it('should show typing indicator and reactions', () => {
    cy.get('input').type('Typing test');
    cy.contains('test@example.com is typing...').should('not.exist');
    cy.get('button').contains('Send').click();
    cy.contains('test@example.com: Typing test').should('be.visible');
    cy.contains('Typing test').parent().trigger('mouseenter');
    cy.get('button').contains('✅').click();
    cy.contains('✅ by test@example.com').should('be.visible');
    cy.contains('test@example.com reacted with ✅').should('be.visible');
    cy.get('button').contains('😣').click();
    cy.contains('😣 by test@example.com').should('be.visible');
    cy.contains('test@example.com reacted with 😣').should('be.visible');
  });

  it('should display admin content and toggle theme', () => {
    cy.visit('/');
    cy.get('input').first().type('admin@example.com');
    cy.get('input').last().type('password123');
    cy.get('button').click();
    cy.contains('Connected to chat server!').should('be.visible');
    cy.get('h4').should('contain', 'Conversational CRM (Admin)');
    cy.contains('Admin: Manage users').should('be.visible');
    cy.get('input').type('Admin message');
    cy.get('button').contains('Send').click();
    cy.contains('admin@example.com (Admin): Admin message').should('be.visible');
    cy.get('.MuiAvatar-root').contains('AD').should('be.visible');
    cy.contains('Admin message').parent().trigger('mouseenter');
    cy.get('button').contains('❤️').click();
    cy.contains('❤️ by admin@example.com').should('be.visible');
    cy.contains('admin@example.com reacted with ❤️').should('be.visible');
    cy.get('button[aria-label="Toggle theme"]').click();
    cy.get('body').should('have.css', 'background-color', 'rgb(18, 18, 18)');
  });
});
