# Copyright (c) 2023-present Plane Software, Inc. and contributors
# SPDX-License-Identifier: AGPL-3.0-only
# See the LICENSE file for details.

# Third party imports
from rest_framework.response import Response
from rest_framework import status

# Module imports
from plane.app.permissions.project import ProjectEntityPermission
from plane.api.views.base import BaseAPIView
from plane.db.models import CustomPropertyDefinition, Project
from plane.api.serializers import CustomPropertyDefinitionSerializer


class CustomPropertyListCreateAPIEndpoint(BaseAPIView):
    permission_classes = [ProjectEntityPermission]
    model = CustomPropertyDefinition
    serializer_class = CustomPropertyDefinitionSerializer

    def get_queryset(self):
        return self.model.objects.filter(
            workspace__slug=self.workspace_slug,
            project_id=self.project_id,
        )

    def post(self, request, slug, project_id):
        project = Project.objects.filter(id=project_id, workspace__slug=slug).first()
        if not project:
            return Response(status=status.HTTP_404_NOT_FOUND, data={"error": "Project not found"})

        serializer = self.serializer_class(data=request.data, context={"project_id": project_id})
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def get(self, request, slug, project_id):
        definitions = self.get_queryset()
        serializer = self.serializer_class(definitions, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class CustomPropertyDetailAPIEndpoint(BaseAPIView):
    permission_classes = [ProjectEntityPermission]
    model = CustomPropertyDefinition
    serializer_class = CustomPropertyDefinitionSerializer

    def get_queryset(self):
        return self.model.objects.filter(workspace__slug=self.workspace_slug, project_id=self.project_id)

    def get(self, request, slug, project_id, property_id):
        definition = self.get_queryset().filter(pk=property_id).first()
        if not definition:
            return Response(status=status.HTTP_404_NOT_FOUND, data={"error": "Custom property not found"})

        serializer = self.serializer_class(definition)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def patch(self, request, slug, project_id, property_id):
        definition = self.get_queryset().filter(pk=property_id).first()
        if not definition:
            return Response(status=status.HTTP_404_NOT_FOUND, data={"error": "Custom property not found"})

        serializer = self.serializer_class(definition, data=request.data, partial=True, context={"project_id": project_id})
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)

    def delete(self, request, slug, project_id, property_id):
        definition = self.get_queryset().filter(pk=property_id).first()
        if not definition:
            return Response(status=status.HTTP_404_NOT_FOUND, data={"error": "Custom property not found"})

        definition.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class CustomPropertyBulkReorderAPIEndpoint(BaseAPIView):
    permission_classes = [ProjectEntityPermission]
    model = CustomPropertyDefinition

    def patch(self, request, slug, project_id):
        sort_orders = request.data.get("sort_orders", [])

        if not sort_orders:
            return Response(status=status.HTTP_400_BAD_REQUEST, data={"error": "sort_orders is required"})

        definitions = self.model.objects.filter(
            workspace__slug=slug,
            project_id=project_id,
        )

        definition_map = {str(d.id): d for d in definitions}

        for item in sort_orders:
            definition_id = item.get("id")
            sort_order = item.get("sort_order")
            if definition_id in definition_map:
                definition_map[definition_id].sort_order = sort_order

        self.model.objects.bulk_update(definition_map.values(), ["sort_order"])

        return Response(status=status.HTTP_200_OK, data={"message": "Reorder successful"})
