"""Tests for the custom user model."""

from django.test import TestCase

from .models import User


class UserManagerTests(TestCase):
    def test_create_user_normalises_email(self):
        user = User.objects.create_user("Person@Example.COM", "s3cret-password")

        self.assertEqual(user.email, "person@example.com")
        self.assertTrue(user.check_password("s3cret-password"))
        self.assertTrue(user.is_active)
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

    def test_create_user_requires_email(self):
        with self.assertRaisesMessage(ValueError, "email"):
            User.objects.create_user("", "s3cret-password")

    def test_create_superuser_has_admin_flags(self):
        user = User.objects.create_superuser("admin@example.com", "s3cret-password")

        self.assertTrue(user.is_staff)
        self.assertTrue(user.is_superuser)

    def test_email_is_unique(self):
        User.objects.create_user("person@example.com", "s3cret-password")

        with self.assertRaises(Exception):
            User.objects.create_user("person@example.com", "another-password")
