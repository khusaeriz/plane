# Copyright (c) 2023-present Plane Software, Inc. and contributors
# SPDX-License-Identifier: AGPL-3.0-only
# See the LICENSE file for details.

# Django imports
from django.db import models

# Module imports
from .project import ProjectBaseModel

CUSTOM_PROPERTY_TYPE_CHOICES = (
    ("TEXT", "Text"),
    ("NUMBER", "Number"),
    ("DATE", "Date"),
    ("BOOLEAN", "Boolean"),
    ("DROPDOWN", "Dropdown"),
    ("MULTI_SELECT", "Multi Select"),
    ("URL", "URL"),
    ("USER", "User"),
)


class CustomPropertyDefinition(ProjectBaseModel):
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, default="")
    property_type = models.CharField(
        max_length=50,
        choices=CUSTOM_PROPERTY_TYPE_CHOICES,
        default="TEXT",
    )
    options = models.JSONField(default=list, blank=True)
    default_value = models.TextField(blank=True, null=True)
    required = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    sort_order = models.FloatField(default=65535)

    class Meta:
        verbose_name = "Custom Property Definition"
        verbose_name_plural = "Custom Property Definitions"
        db_table = "custom_property_definitions"
        ordering = ("sort_order", "created_at")

    def __str__(self):
        return f"{self.name} ({self.property_type})"


class IssueCustomPropertyValue(ProjectBaseModel):
    issue = models.ForeignKey(
        "Issue",
        on_delete=models.CASCADE,
        related_name="custom_property_values",
    )
    property = models.ForeignKey(
        CustomPropertyDefinition,
        on_delete=models.CASCADE,
        related_name="issue_values",
    )
    value = models.TextField(blank=True, null=True)

    class Meta:
        verbose_name = "Issue Custom Property Value"
        verbose_name_plural = "Issue Custom Property Values"
        db_table = "issue_custom_property_values"
        unique_together = ("issue", "property")

    def __str__(self):
        return f"{self.property.name}: {self.value}"
