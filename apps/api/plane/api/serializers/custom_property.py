# Copyright (c) 2023-present Plane Software, Inc. and contributors
# SPDX-License-Identifier: AGPL-3.0-only
# See the LICENSE file for details.

# Third party imports
from rest_framework import serializers

# Module imports
from plane.db.models import CustomPropertyDefinition, IssueCustomPropertyValue
from .base import BaseSerializer


class CustomPropertyDefinitionSerializer(BaseSerializer):
    class Meta:
        model = CustomPropertyDefinition
        fields = "__all__"
        read_only_fields = ["id", "workspace", "project", "created_by", "updated_by", "created_at", "updated_at"]

    def create(self, validated_data):
        project_id = self.context.get("project_id")
        validated_data["project_id"] = project_id
        if "workspace" not in validated_data:
            from plane.db.models import Project
            project = Project.objects.get(id=project_id)
            validated_data["workspace_id"] = project.workspace_id
        return super().create(validated_data)


class CustomPropertyValueSerializer(serializers.Serializer):
    id = serializers.CharField(required=False, read_only=True)
    property = serializers.UUIDField()
    value = serializers.CharField(allow_blank=True, allow_null=True, required=False)


class IssueCustomPropertyValueSerializer(BaseSerializer):
    property_details = CustomPropertyDefinitionSerializer(source="property", read_only=True)

    class Meta:
        model = IssueCustomPropertyValue
        fields = "__all__"
        read_only_fields = ["id", "workspace", "project", "issue", "created_by", "updated_by", "created_at", "updated_at"]
